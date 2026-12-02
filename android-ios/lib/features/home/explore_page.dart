import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/config/app_config.dart';
import '../../core/l10n/strings.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/utils/formatters.dart';
import '../../core/widgets/neo_widgets.dart';
import '../../data/models/models.dart';
import '../../data/providers.dart';
import '../../data/repositories/equipment_repository.dart';
import '../../data/repositories/users_repository.dart';
import '../common/paginated_list_controller.dart';
import '../equipment/equipment_detail_page.dart';
import '../equipment/widgets/equipment_card.dart';
import '../notifications/notifications_page.dart';
import 'widgets/discovery_rails.dart';
import '../map/nearby_map_page.dart';
import '../shell/profile_button.dart';

/// Home / Explore.
///
/// Boosted listings already come back first from `GET /equipment`, so the grid
/// is rendered in response order and nothing is re-sorted client-side.
class ExplorePage extends ConsumerStatefulWidget {
  const ExplorePage({super.key});

  @override
  ConsumerState<ExplorePage> createState() => _ExplorePageState();
}

class _ExplorePageState extends ConsumerState<ExplorePage> {
  final TextEditingController _search = TextEditingController();
  final ScrollController _scroll = ScrollController();

  String? _category;
  String? _location;
  EquipmentQuery _query = const EquipmentQuery();
  Timer? _debounce;

  late final NotifierProvider<PaginatedListController<Equipment>,
      PaginatedList<Equipment>> _listProvider;

  @override
  void initState() {
    super.initState();
    _listProvider = NotifierProvider<PaginatedListController<Equipment>,
        PaginatedList<Equipment>>(
      () => PaginatedListController<Equipment>(_fetch,
          pageSize: AppConfig.pageSize),
    );
    _scroll.addListener(_onScroll);
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _scroll.dispose();
    _search.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (!_scroll.hasClients) return;
    final double remaining =
        _scroll.position.maxScrollExtent - _scroll.position.pixels;
    if (remaining < 600) {
      ref.read(_listProvider.notifier).loadMore();
    }
  }

  Future<PaginatedList<Equipment>> _fetch(int page, int limit) async {
    final result = await ref
        .read(equipmentRepositoryProvider)
        .list(_query.copyWith(page: page, limit: limit));
    return result;
  }

  void _applyQuery({String? search, EquipmentCategory? category, bool clearCategory = false, String? location}) {
    setState(() {
      // Keep the highlighted category tile in step with the query.
      if (clearCategory) {
        _category = null;
      } else if (category != null) {
        _category = category.wire;
      }
      _query = _query.copyWith(
        page: 1,
        search: search,
        category: category,
        clearCategory: clearCategory,
        location: location ?? _location,
      );
    });
    ref.invalidate(_listProvider);
  }

  Future<void> _openFilters() async {
    final EquipmentQuery? result = await showNeoSheet<EquipmentQuery>(
      context,
      scrollable: true,
      child: _FilterSheet(initial: _query),
    );
    if (result == null || !mounted) return;
    setState(() {
      _query = result;
      _category = result.category?.wire;
      _location = result.location;
    });
    ref.invalidate(_listProvider);
  }

  @override
  Widget build(BuildContext context) {
    final PaginatedList<Equipment> list = ref.watch(_listProvider);
    final AppUser? user = ref.watch(sessionProvider).user;
    final double top = MediaQuery.paddingOf(context).top;
    final bool browsing = !_query.isFiltered && _category == null;

    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      body: RefreshIndicator(
        color: AppColors.accent,
        edgeOffset: top,
        onRefresh: () async {
          await ref.read(_listProvider.notifier).refresh();
          ref.invalidate(platformConfigProvider);
          ref.invalidate(popularEquipmentProvider);
          ref.invalidate(nearbyEquipmentProvider);
        },
        child: CustomScrollView(
          controller: _scroll,
          slivers: [
            SliverToBoxAdapter(child: _hero(context, user, top)),
            SliverToBoxAdapter(child: _categories(context)),
            if (browsing)
              SliverToBoxAdapter(
                child: DiscoveryRails(between: _mapSpotlight(context)),
              ),
            SliverToBoxAdapter(child: _metaRow(context)),
            ..._body(list),
            // Room for the floating tab bar, which content scrolls behind.
            SliverToBoxAdapter(
              child: SizedBox(
                  height: 96 + MediaQuery.paddingOf(context).bottom),
            ),
          ],
        ),
      ),
    );
  }

  /// Greeting, headline and search, lit by a soft coral glow that runs up
  /// under the status bar.
  Widget _hero(BuildContext context, AppUser? user, double top) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        const Positioned(
          top: -170,
          right: -150,
          width: 440,
          height: 440,
          child: GlowBackdrop(center: Alignment.center, radius: 0.5),
        ),
        Padding(
          padding: EdgeInsets.only(top: top),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _header(context, user),
              _searchBar(context),
            ],
          ),
        ),
      ],
    );
  }

  Widget _header(BuildContext context, AppUser? user) {
    final DateTime hour = DateTime.now();
    final S s = L10n.i;
    final String greeting = hour.hour < 12
        ? s.greetingMorning
        : (hour.hour < 18 ? s.greetingAfternoon : s.greetingEvening);

    return TabHeader(
      eyebrow: user == null
          ? greeting
          : '$greeting, ${user.fullName.split(' ').first}',
      title: L10n.i.exploreHeadline,
      split: true,
      actions: [
        NotificationsButton(
          onTap: () => Navigator.of(context).push<void>(
            MaterialPageRoute<void>(
              builder: (BuildContext _) => const NotificationsPage(),
            ),
          ),
        ),
        const ProfileAvatarButton(),
      ],
    );
  }

  Widget _searchBar(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.lg,
        AppSpacing.lg,
        0,
      ),
      child: Row(
        children: [
          Expanded(
            child: Container(
              height: 56,
              padding: const EdgeInsets.only(left: 18, right: 6),
              decoration: BoxDecoration(
                color: theme.colorScheme.surface,
                borderRadius: AppRadii.pillAll,
                border: Border.all(color: theme.colorScheme.outline),
                boxShadow: theme.brightness == Brightness.dark
                    ? null
                    : AppShadows.card,
              ),
              child: Row(
                children: [
                  Icon(Icons.search_rounded,
                      size: 21, color: theme.colorScheme.onSurfaceVariant),
                  const SizedBox(width: 10),
                  Expanded(
                    child: TextField(
                      controller: _search,
                      textInputAction: TextInputAction.search,
                      style: theme.textTheme.bodyLarge
                          ?.copyWith(color: theme.colorScheme.onSurface),
                      onChanged: (String value) {
                        setState(() {});
                        _debounce?.cancel();
                        _debounce =
                            Timer(const Duration(milliseconds: 420), () {
                          if (mounted) _applyQuery(search: value.trim());
                        });
                      },
                      onSubmitted: (String value) =>
                          _applyQuery(search: value.trim()),
                      decoration: InputDecoration(
                        hintText: L10n.i.exploreSearchHint,
                        filled: false,
                        isDense: true,
                        contentPadding: EdgeInsets.zero,
                        border: InputBorder.none,
                        enabledBorder: InputBorder.none,
                        focusedBorder: InputBorder.none,
                      ),
                    ),
                  ),
                  if (_search.text.isNotEmpty)
                    IconButton(
                      tooltip: L10n.i.commonClear,
                      visualDensity: VisualDensity.compact,
                      icon: Icon(Icons.close_rounded,
                          size: 18,
                          color: theme.colorScheme.onSurfaceVariant),
                      onPressed: () {
                        _search.clear();
                        _applyQuery(search: '');
                      },
                    ),
                  _FilterButton(
                    active: _query.isFiltered,
                    onTap: _openFilters,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(width: AppSpacing.xs),
          HeaderIconButton(
            icon: Icons.map_outlined,
            tooltip: L10n.i.mapTitle,
            size: 56,
            onPressed: () => Navigator.of(context).push<void>(
              MaterialPageRoute<void>(builder: (_) => const NearbyMapPage()),
            ),
          ),
        ],
      ),
    );
  }

  Widget _categories(BuildContext context) {
    return SizedBox(
      height: 122,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(
          AppSpacing.lg - 4,
          AppSpacing.lg,
          AppSpacing.lg - 4,
          0,
        ),
        children: <Widget>[
          _CategoryTile(
            label: L10n.i.chipAll,
            icon: Icons.grid_view_rounded,
            selected: _category == null,
            onTap: () =>
                _applyQuery(clearCategory: true, search: _search.text.trim()),
          ),
          ...EquipmentCategory.values.map((EquipmentCategory category) {
            return _CategoryTile(
              label: _shortLabel(category),
              icon: equipmentCategoryIcon(category),
              selected: _category == category.wire,
              onTap: () => _applyQuery(
                category: category,
                search: _search.text.trim(),
              ),
            );
          }),
        ],
      ),
    );
  }

  /// Dark promo card that leads to the live map of lenders and borrowers.
  Widget _mapSpotlight(BuildContext context) {
    final S s = L10n.i;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
      child: SpotlightCard(
        padding: const EdgeInsets.fromLTRB(20, 18, 14, 18),
        glowCenter: const Alignment(0.75, 0.2),
        onTap: () => Navigator.of(context).push<void>(
          MaterialPageRoute<void>(builder: (_) => const NearbyMapPage()),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Eyebrow(s.exploreNearbySub, dot: true),
                  const SizedBox(height: 10),
                  Text(
                    s.mapTitle,
                    style: AppTypography.headlineLarge.copyWith(
                      color: Colors.white,
                      fontSize: 23,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${s.mapLayerLenders} · ${s.mapLayerBorrowers}',
                    style: AppTypography.bodySmall
                        .copyWith(color: AppColors.grey400),
                  ),
                  const SizedBox(height: 14),
                  Container(
                    padding: const EdgeInsets.fromLTRB(14, 8, 10, 8),
                    decoration: const BoxDecoration(
                      color: Colors.white,
                      borderRadius: AppRadii.pillAll,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          s.mapOpen,
                          style: AppTypography.labelMedium.copyWith(
                            color: AppColors.grey900,
                            fontWeight: AppFontWeight.bold,
                          ),
                        ),
                        const SizedBox(width: 4),
                        const Icon(Icons.arrow_forward_rounded,
                            size: 15, color: AppColors.accent),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            const SizedBox(width: 112, height: 112, child: _MiniMapArt()),
          ],
        ),
      ),
    );
  }

  Widget _metaRow(BuildContext context) {
    final PaginatedList<Equipment> list = ref.watch(_listProvider);

    final int total =
        (list.meta['total'] as int?) ?? list.items.length;
    final String count = L10n.i.itemCount(total);

    final List<String> active = <String>[
      if (_location != null && _location!.isNotEmpty) _location!,
      if (_query.minPrice != null || _query.maxPrice != null)
        L10n.i.filterPriceChip,
      if (_query.date != null) Dates.short(_query.date!),
    ];

    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.xl,
        AppSpacing.lg,
        AppSpacing.xs,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Eyebrow(count),
                    const SizedBox(height: 6),
                    Text(
                      _category == null
                          ? L10n.i.bkBrowseCta
                          : _categoryTitle(),
                      style: Theme.of(context).textTheme.headlineMedium,
                    ),
                  ],
                ),
              ),
              if (_query.isFiltered || _category != null)
                PillAction(
                  label: L10n.i.commonClear,
                  icon: Icons.close_rounded,
                  onTap: _clearAll,
                ),
            ],
          ),
          if (active.isNotEmpty) ...[
            const SizedBox(height: AppSpacing.sm),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: active
                  .map((String a) => NeoBadge(
                        label: a,
                        tone: BadgeTone.accent,
                        icon: Icons.tune_rounded,
                      ))
                  .toList(),
            ),
          ],
        ],
      ),
    );
  }

  String _categoryTitle() {
    for (final EquipmentCategory c in EquipmentCategory.values) {
      if (c.wire == _category) return c.label;
    }
    return L10n.i.bkBrowseCta;
  }

  void _clearAll() {
    _search.clear();
    setState(() {
      _category = null;
      _location = null;
      _query = const EquipmentQuery();
    });
    ref.invalidate(_listProvider);
  }

  List<Widget> _body(PaginatedList<Equipment> page) {
    final PaginatedListController<Equipment> controller =
        ref.read(_listProvider.notifier);

    if (!controller.initialised) {
      return <Widget>[
        SliverPadding(
          padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
          sliver: _grid(
            List<Widget>.generate(
              6,
              (int i) => const SkeletonCard(height: 210),
            ),
          ),
        ),
      ];
    }

    if (controller.error != null && page.isEmpty) {
      return <Widget>[
        SliverFillRemaining(
          hasScrollBody: false,
          child: NeoErrorState(
            message: controller.error!,
            onRetry: () => ref.read(_listProvider.notifier).loadInitial(),
          ),
        ),
      ];
    }

    if (page.isEmpty) {
      final S s = L10n.i;
      return <Widget>[
        SliverFillRemaining(
          hasScrollBody: false,
          child: NeoEmptyState(
            icon: Icons.search_off_rounded,
            title: _query.isFiltered ? s.emptyNoMatchesTitle : s.emptyNoEquipmentTitle,
            message: _query.isFiltered
                ? s.emptyNoMatchesBody
                : s.emptyNoEquipmentBody,
            actionLabel: _query.isFiltered ? s.emptyClearFilters : null,
            onAction: () {
              _search.clear();
              setState(() {
                _category = null;
                _location = null;
                _query = const EquipmentQuery();
              });
              ref.invalidate(_listProvider);
            },
          ),
        ),
      ];
    }

    return <Widget>[
      SliverPadding(
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.lg),
        sliver: _grid(
          page.items.asMap().entries.map((MapEntry<int, Equipment> e) {
            return EquipmentCard(
              item: e.value,
              onTap: () => Navigator.of(context).push<void>(
                MaterialPageRoute<void>(
                  builder: (BuildContext _) => EquipmentDetailPage(
                    equipmentId: e.value.id,
                  ),
                ),
              ),
            );
          }).toList(),
        ),
      ),
      SliverToBoxAdapter(
        child: ListFooterLoader(
          loading: controller.isLoadingMore,
          endLabel: page.hasMore ? null : L10n.i.endOfList,
        ),
      ),
    ];
  }

  Widget _grid(List<Widget> children) => SliverGrid(
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          mainAxisSpacing: AppSpacing.sm,
          crossAxisSpacing: AppSpacing.sm,
          childAspectRatio: 0.63,
        ),
        delegate: SliverChildListDelegate(children),
      );

  String _shortLabel(EquipmentCategory category) {
    final S s = L10n.i;
    return switch (category) {
      EquipmentCategory.chairs => s.catChairs,
      EquipmentCategory.tables => s.catTables,
      EquipmentCategory.tents => s.catTents,
      EquipmentCategory.speakers => s.catSpeakers,
      EquipmentCategory.lights => s.catLights,
      EquipmentCategory.coolers => s.catCoolers,
      EquipmentCategory.generators => s.catGenerators,
      EquipmentCategory.decorations => s.catDecor,
      EquipmentCategory.other => s.catOther,
    };
  }
}

/// Round filter control that sits inside the search pill.
class _FilterButton extends StatelessWidget {
  const _FilterButton({required this.active, required this.onTap});

  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    return Tooltip(
      message: L10n.i.filterTitle,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        width: 44,
        height: 44,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: active ? AppGradients.accent : null,
          color: active ? null : theme.colorScheme.surfaceContainerHigh,
          boxShadow: active ? AppShadows.accent : null,
        ),
        child: Material(
          type: MaterialType.transparency,
          shape: const CircleBorder(),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap,
            child: Icon(
              Icons.tune_rounded,
              size: 20,
              color: active ? Colors.white : theme.colorScheme.onSurface,
            ),
          ),
        ),
      ),
    );
  }
}

/// Square icon tile with a caption, used for the category strip. The
/// selected tile fills with the coral gradient and glows.
class _CategoryTile extends StatelessWidget {
  const _CategoryTile({
    required this.label,
    required this.icon,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    return Semantics(
      button: true,
      selected: selected,
      label: label,
      excludeSemantics: true,
      child: SizedBox(
        width: 76,
        child: PressableScale(
          scale: 0.94,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: onTap,
            child: Column(
              children: [
                AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  curve: Curves.easeOutCubic,
                  width: 62,
                  height: 62,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(20),
                    gradient: selected ? AppGradients.accent : null,
                    color: selected ? null : theme.colorScheme.surface,
                    border: Border.all(
                      color: selected
                          ? Colors.transparent
                          : theme.colorScheme.outline,
                    ),
                    boxShadow: selected ? AppShadows.glow : null,
                  ),
                  child: Icon(
                    icon,
                    size: 25,
                    color: selected ? Colors.white : AppColors.accent,
                  ),
                ),
                const SizedBox(height: 7),
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: theme.textTheme.labelMedium?.copyWith(
                    fontSize: 12.5,
                    color: selected
                        ? theme.colorScheme.onSurface
                        : theme.colorScheme.onSurfaceVariant,
                    fontWeight: selected
                        ? AppFontWeight.bold
                        : AppFontWeight.medium,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// A tiny abstract map for the spotlight card: grid streets, a range ring
/// and a few pins around "you".
class _MiniMapArt extends StatelessWidget {
  const _MiniMapArt();

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: _MiniMapPainter());
  }
}

class _MiniMapPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final Offset c = size.center(Offset.zero);
    final double r = size.shortestSide / 2;

    // Streets.
    final Paint street = Paint()
      ..color = Colors.white.withValues(alpha: 0.08)
      ..strokeWidth = 1.2
      ..style = PaintingStyle.stroke;
    canvas.save();
    canvas.clipPath(Path()..addOval(Rect.fromCircle(center: c, radius: r)));
    for (double d = -r; d <= r; d += r / 3) {
      canvas.drawLine(c + Offset(-r, d + 6), c + Offset(r, d - 10), street);
      canvas.drawLine(c + Offset(d - 4, -r), c + Offset(d + 12, r), street);
    }
    canvas.restore();

    // Range rings.
    final Paint ring = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;
    ring.color = AppColors.accent.withValues(alpha: 0.35);
    canvas.drawCircle(c, r * 0.92, ring);
    ring.color = AppColors.accent.withValues(alpha: 0.55);
    canvas.drawCircle(c, r * 0.55, ring);
    canvas.drawCircle(
      c,
      r * 0.55,
      Paint()..color = AppColors.accent.withValues(alpha: 0.10),
    );

    // Pins: coral lenders, graphite borrowers.
    void pin(Offset o, Color fill) {
      canvas.drawCircle(
        o + const Offset(0, 2),
        6.5,
        Paint()
          ..color = Colors.black.withValues(alpha: 0.4)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3),
      );
      canvas.drawCircle(o, 6.5, Paint()..color = Colors.white);
      canvas.drawCircle(o, 4.2, Paint()..color = fill);
    }

    pin(c + Offset(-r * 0.62, -r * 0.30), AppColors.accent);
    pin(c + Offset(r * 0.50, -r * 0.55), AppColors.accent);
    pin(c + Offset(r * 0.66, r * 0.34), AppColors.grey600);
    pin(c + Offset(-r * 0.28, r * 0.66), AppColors.accent);

    // You.
    canvas.drawCircle(
      c,
      13,
      Paint()..color = AppColors.accent.withValues(alpha: 0.25),
    );
    canvas.drawCircle(c, 7, Paint()..color = Colors.white);
    canvas.drawCircle(c, 4.5, Paint()..color = AppColors.accent);
  }

  @override
  bool shouldRepaint(_MiniMapPainter oldDelegate) => false;
}

/// Bottom sheet for price, date and location filters.
class _FilterSheet extends ConsumerStatefulWidget {
  const _FilterSheet({required this.initial});

  final EquipmentQuery initial;

  @override
  ConsumerState<_FilterSheet> createState() => _FilterSheetState();
}

class _FilterSheetState extends ConsumerState<_FilterSheet> {
  late EquipmentQuery _query = widget.initial;
  late final TextEditingController _location =
      TextEditingController(text: widget.initial.location ?? '');
  late DateTime? _date = widget.initial.date;

  @override
  void dispose() {
    _location.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final S s = L10n.i;
    final AsyncValue<List<RwandaLocation>> locations =
        ref.watch(locationsProvider);

    return Padding(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.lg,
        AppSpacing.sm,
        AppSpacing.lg,
        AppSpacing.lg,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(s.filterTitle, style: theme.textTheme.headlineMedium),
          const SizedBox(height: AppSpacing.lg),
          Text(s.filterWhere, style: theme.textTheme.titleSmall),
          const SizedBox(height: AppSpacing.xs),
          NeoField(
            label: s.filterSectorLabel,
            hint: 'Kigali - Nyarugenge',
            controller: _location,
            prefixIcon: Icons.place_outlined,
          ),
          if (locations.hasValue && locations.value!.isNotEmpty) ...[
            const SizedBox(height: AppSpacing.xs),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: locations.value!
                  .take(4)
                  .expand((RwandaLocation l) => l.districts.take(4))
                  .map((String district) => NeoChip(
                        label: district,
                        dense: true,
                        selected: _location.text == district,
                        onTap: () => setState(() {
                          _location.text = district;
                          _query = _query.copyWith(location: district);
                        }),
                      ))
                  .toList(),
            ),
          ],
          const SizedBox(height: AppSpacing.lg),
          Row(
            children: [
              Text(s.filterDailyPrice, style: theme.textTheme.titleSmall),
              const Spacer(),
              Text(
                _priceLabel,
                style: theme.textTheme.labelMedium
                    ?.copyWith(color: AppColors.accent),
              ),
            ],
          ),
          RangeSlider(
            values: RangeValues(
              (_query.minPrice ?? 0).toDouble(),
              (_query.maxPrice ?? 200000).toDouble(),
            ),
            min: 0,
            max: 200000,
            divisions: 40,
            labels: RangeLabels(
              _shortPrice(_query.minPrice ?? 0),
              _shortPrice(_query.maxPrice ?? 200000),
            ),
            onChanged: (RangeValues v) => setState(() {
              _query = _query.copyWith(
                minPrice: v.start <= 0 ? null : v.start,
                maxPrice: v.end >= 200000 ? null : v.end,
              );
            }),
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(s.filterAvailableOn, style: theme.textTheme.titleSmall),
          const SizedBox(height: AppSpacing.xs),
          NeoCard(
            onTap: _pickDate,
            child: Row(
              children: [
                const Icon(Icons.event_rounded, size: 20, color: AppColors.accent),
                const SizedBox(width: AppSpacing.sm),
                Expanded(
                  child: Text(
                    _date == null
                        ? s.filterAnyDate
                        : '${Dates.weekdayLong(_date!)} ${Dates.full(_date!)}',
                    style: theme.textTheme.titleSmall,
                  ),
                ),
                if (_date != null)
                  TextButton(
                    onPressed: () => setState(() {
                      _date = null;
                      _query = _query.copyWith(clearDate: true);
                    }),
                    child: Text(L10n.i.commonClear),
                  )
                else
                  const Icon(Icons.chevron_right_rounded, size: 20),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.xl),
          NeoButton(
            label: s.filterShowResults,
            onPressed: () {
              Navigator.of(context).pop(
                _query.copyWith(location: _location.text.trim()),
              );
            },
          ),
          const SizedBox(height: AppSpacing.xs),
          NeoButton(
            label: s.filterReset,
            variant: NeoButtonVariant.ghost,
            onPressed: () => Navigator.of(context).pop(const EquipmentQuery()),
          ),
        ],
      ),
    );
  }

  String get _priceLabel {
    final double? min = _query.minPrice;
    final double? max = _query.maxPrice;
    if (min == null && max == null) return L10n.i.filterAnyPrice;
    return '${min == null ? '0' : _shortPrice(min)} – '
        '${max == null ? '200K+' : _shortPrice(max)}';
  }

  String _shortPrice(double v) => Money.compact(v).replaceAll(' RWF', '');

  Future<void> _pickDate() async {
    final DateTime now = DateTime.now();
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: _date ?? now.add(const Duration(days: 1)),
      firstDate: now,
      lastDate: now.add(const Duration(days: 365)),
      helpText: L10n.i.filterDateHelp,
    );
    if (picked != null) {
      setState(() {
        _date = picked;
        _query = _query.copyWith(date: picked);
      });
    }
  }
}

/// Bell with an unread dot driven by `GET /notifications/unread`.
class NotificationsButton extends ConsumerStatefulWidget {
  const NotificationsButton({super.key, required this.onTap});

  final VoidCallback onTap;

  @override
  ConsumerState<NotificationsButton> createState() => _NotificationsButtonState();
}

class _NotificationsButtonState extends ConsumerState<NotificationsButton> {
  int _unread = 0;

  @override
  void initState() {
    super.initState();
    Future<void>.microtask(_load);
  }

  Future<void> _load() async {
    try {
      final result = await ref
          .read(notificationsRepositoryProvider)
          .unread(limit: 1);
      if (mounted) {
        setState(() {
          _unread = result.meta['total'] as int? ?? 0;
        });
      }
    } catch (_) {
    }
  }

  @override
  Widget build(BuildContext context) {
    return HeaderIconButton(
      icon: Icons.notifications_none_rounded,
      badge: _unread,
      tooltip: L10n.i.tooltipNotifications,
      onPressed: () {
        _load();
        widget.onTap();
      },
    );
  }
}