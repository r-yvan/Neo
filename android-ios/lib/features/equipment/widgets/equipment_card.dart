import 'package:flutter/material.dart';

import '../../../core/l10n/strings.dart';

import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/utils/formatters.dart';
import '../../../core/widgets/neo_widgets.dart';
import '../../../data/models/models.dart';

/// Two-column marketplace tile. The photo leads: price sits on the photo in
/// a glass tag, boosted listings get a coral "Boosted" pill, and the text
/// block underneath keeps to title, place and rating.
///
/// Inside a fixed-height slot (grid cell, rail) the photo flexes to fill the
/// space left by the text, so larger text sizes never overflow.
class EquipmentCard extends StatelessWidget {
  const EquipmentCard({
    super.key,
    required this.item,
    this.onTap,
    this.onFavorite,
    this.favorite = false,
    this.width,
    this.showOwner = true,
  });

  final Equipment item;
  final VoidCallback? onTap;
  final VoidCallback? onFavorite;
  final bool favorite;
  final double? width;
  final bool showOwner;

  static const double _frame = 6;
  static const double _radius = 20;

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final bool dark = theme.brightness == Brightness.dark;

    return SizedBox(
      width: width,
      child: PressableScale(
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            borderRadius: BorderRadius.circular(_radius),
            border: Border.all(
              color: theme.colorScheme.outline.withValues(alpha: dark ? 1 : 0.7),
            ),
            boxShadow: dark ? null : AppShadows.card,
          ),
          child: Material(
            type: MaterialType.transparency,
            borderRadius: BorderRadius.circular(_radius),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: onTap,
              child: Padding(
                padding: const EdgeInsets.all(_frame),
                child: LayoutBuilder(
                  builder: (BuildContext context, BoxConstraints c) {
                    final Widget photo = _photo(context);
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (c.hasBoundedHeight)
                          Expanded(child: photo)
                        else
                          AspectRatio(aspectRatio: 1, child: photo),
                        _details(context),
                      ],
                    );
                  },
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _photo(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    const double inner = _radius - _frame + 1;
    return ClipRRect(
      borderRadius: BorderRadius.circular(inner),
      child: Stack(
        fit: StackFit.expand,
        children: [
          EquipmentImage(
            source: item.images.isEmpty ? '' : item.images.first,
            width: double.infinity,
            height: double.infinity,
            radius: 0,
            fallbackIcon: _categoryIcon(item.category),
            fallbackLabel: item.category.label,
          ),
          if (item.images.isNotEmpty)
            const Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              height: 64,
              child: DecoratedBox(
                decoration: BoxDecoration(gradient: AppGradients.photoScrim),
              ),
            ),
          if (item.boostIsActive)
            Positioned(
              top: 8,
              left: 8,
              child: AccentPill(
                label: L10n.i.badgeBoosted,
                icon: Icons.bolt_rounded,
              ),
            ),
          if (onFavorite != null)
            Positioned(
              top: 6,
              right: 6,
              child: GlassIconButton(
                icon: favorite
                    ? Icons.favorite_rounded
                    : Icons.favorite_border_rounded,
                iconColour: favorite ? AppColors.accent : null,
                size: 34,
                iconSize: 17,
                onPressed: onFavorite,
              ),
            ),
          Positioned(
            left: 8,
            bottom: 8,
            right: 8,
            child: Align(
              alignment: Alignment.centerLeft,
              child: GlassPill(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                child: Text.rich(
                  TextSpan(
                    children: [
                      TextSpan(
                        text: Money.format(item.pricePerDay),
                        style: const TextStyle(
                          fontWeight: AppFontWeight.bold,
                          letterSpacing: -0.2,
                        ),
                      ),
                      TextSpan(
                        text: ' ${L10n.i.perDay}',
                        style: TextStyle(
                          color: Colors.white.withValues(alpha: 0.72),
                          fontWeight: AppFontWeight.medium,
                        ),
                      ),
                    ],
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: theme.textTheme.labelMedium?.copyWith(
                    color: Colors.white,
                    fontSize: 12.5,
                  ),
                ),
              ),
            ),
          ),
          if (!item.isAvailable)
            Positioned.fill(
              child: ColoredBox(
                color: Colors.black.withValues(alpha: 0.45),
                child: Center(
                  child: GlassPill(
                    dark: false,
                    child: Text(
                      L10n.i.badgeUnavailable,
                      style: AppTypography.labelSmall,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _details(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(6, 10, 6, 6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            item.title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: theme.textTheme.titleSmall?.copyWith(
              fontWeight: AppFontWeight.bold,
              letterSpacing: -0.25,
              color: theme.colorScheme.onSurface,
            ),
          ),
          const SizedBox(height: 3),
          Row(
            children: [
              Icon(Icons.place_outlined,
                  size: 13, color: theme.colorScheme.onSurfaceVariant),
              const SizedBox(width: 3),
              Expanded(
                child: Text(
                  item.location,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: theme.textTheme.bodySmall,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: Align(
                  alignment: Alignment.centerLeft,
                  child: item.totalReviews > 0
                      ? RatingRow(
                          rating: item.averageRating,
                          reviewCount: item.totalReviews,
                          size: 12,
                        )
                      : Text(
                          L10n.i.ratingNew.toUpperCase(),
                          style: AppTypography.monoLabel.copyWith(
                            fontSize: 10,
                            letterSpacing: 1.2,
                            color: AppColors.accent,
                          ),
                        ),
                ),
              ),
              if (showOwner && item.owner != null)
                NeoAvatar(
                  initials: item.owner!.initials,
                  imageUrl: item.owner!.profileImage,
                  size: 24,
                ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Single-column row used in "my listings", search results and owner views.
class EquipmentListTile extends StatelessWidget {
  const EquipmentListTile({
    super.key,
    required this.item,
    this.onTap,
    this.trailing,
    this.subtitleOverride,
  });

  final Equipment item;
  final VoidCallback? onTap;
  final Widget? trailing;
  final String? subtitleOverride;

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
      child: NeoCard(
        onTap: onTap,
        padding: const EdgeInsets.all(10),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            EquipmentImage(
              source: item.images.isEmpty ? '' : item.images.first,
              width: 84,
              height: 84,
              radius: AppRadii.md,
              fallbackIcon: _categoryIcon(item.category),
            ),
            const SizedBox(width: AppSpacing.sm),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: theme.textTheme.titleSmall,
                  ),
                  const SizedBox(height: 3),
                  Text(
                    subtitleOverride ?? '${item.category.label} · ${item.location}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.textTheme.bodySmall,
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Text(
                        '${Money.format(item.pricePerDay)}${L10n.i.perDay}',
                        style: theme.textTheme.titleSmall
                            ?.copyWith(color: AppColors.accent),
                      ),
                      if (item.boostIsActive) ...[
                        const SizedBox(width: AppSpacing.xs),
                        NeoBadge(
                          label: L10n.i.badgeBoosted,
                          tone: BadgeTone.accent,
                          icon: Icons.bolt_rounded,
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
            if (trailing != null) trailing!,
          ],
        ),
      ),
    );
  }
}

IconData _categoryIcon(EquipmentCategory category) => switch (category) {
      EquipmentCategory.chairs => Icons.event_seat_rounded,
      EquipmentCategory.tables => Icons.table_restaurant_rounded,
      EquipmentCategory.tents => Icons.holiday_village_rounded,
      EquipmentCategory.speakers => Icons.speaker_rounded,
      EquipmentCategory.lights => Icons.flare_rounded,
      EquipmentCategory.coolers => Icons.ac_unit_rounded,
      EquipmentCategory.generators => Icons.electric_bolt_rounded,
      EquipmentCategory.decorations => Icons.auto_awesome_rounded,
      EquipmentCategory.other => Icons.inventory_2_rounded,
    };

/// Public so screens can use the same glyph for category headers.
IconData equipmentCategoryIcon(EquipmentCategory category) =>
    _categoryIcon(category);