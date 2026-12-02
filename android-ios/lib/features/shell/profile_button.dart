import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/l10n/strings.dart';
import '../../core/theme/app_colors.dart';
import '../../core/widgets/neo_widgets.dart';
import '../../data/models/models.dart';
import '../../data/providers.dart';
import '../profile/profile_page.dart';

/// Opens the profile screen on top of the shell.
void openProfile(BuildContext context) => Navigator.of(context).push<void>(
      MaterialPageRoute<void>(builder: (BuildContext _) => const ProfilePage()),
    );

/// The signed-in user's avatar, shown at the top-right of every main tab.
/// Profile is no longer a tab, so this is how every role reaches it.
class ProfileAvatarButton extends ConsumerWidget {
  const ProfileAvatarButton({super.key, this.size = 44});

  final double size;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final AppUser? user = ref.watch(sessionProvider).user;
    final ThemeData theme = Theme.of(context);
    final bool admin = user?.isAdmin ?? false;

    return Tooltip(
      message: L10n.i.navProfile,
      child: Semantics(
        button: true,
        label: L10n.i.navProfile,
        // The circle clips the avatar; the status dot lives outside the clip
        // so it can sit on top of the ring instead of being cut off.
        child: SizedBox(
          width: size,
          height: size,
          child: Stack(
            clipBehavior: Clip.none,
            children: <Widget>[
              Positioned.fill(
                child: Material(
                  color: theme.colorScheme.surface,
                  shape: CircleBorder(
                    side: BorderSide(
                      color: admin
                          ? AppColors.accent.withValues(alpha: 0.55)
                          : theme.colorScheme.outline,
                      width: 1.4,
                    ),
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    onTap: () => openProfile(context),
                    child: Padding(
                      padding: const EdgeInsets.all(3),
                      child: NeoAvatar(
                        initials: user?.initials ?? '?',
                        imageUrl: user?.profileImage,
                        size: size - 6,
                      ),
                    ),
                  ),
                ),
              ),
              if (admin)
                const Positioned(
                  top: -3,
                  right: -3,
                  child: IgnorePointer(child: _StatusDot()),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Coral dot that pops in, then breathes with a soft halo.
class _StatusDot extends StatefulWidget {
  const _StatusDot();

  @override
  State<_StatusDot> createState() => _StatusDotState();
}

class _StatusDotState extends State<_StatusDot> with TickerProviderStateMixin {
  late final AnimationController _intro = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 520),
  )..forward();
  late final AnimationController _pulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 2000),
  )..repeat();

  @override
  void dispose() {
    _intro.dispose();
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final Color ring = Theme.of(context).scaffoldBackgroundColor;
    const double dot = 14;
    return ScaleTransition(
      scale: CurvedAnimation(parent: _intro, curve: Curves.elasticOut),
      child: SizedBox(
        width: dot,
        height: dot,
        child: Stack(
          clipBehavior: Clip.none,
          alignment: Alignment.center,
          children: <Widget>[
            AnimatedBuilder(
              animation: _pulse,
              builder: (BuildContext context, Widget? _) {
                final double v = Curves.easeOut.transform(_pulse.value);
                return Container(
                  width: dot + 12 * v,
                  height: dot + 12 * v,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: AppColors.accent.withValues(alpha: 0.35 * (1 - v)),
                  ),
                );
              },
            ),
            Container(
              width: dot,
              height: dot,
              decoration: BoxDecoration(
                color: AppColors.accent,
                shape: BoxShape.circle,
                border: Border.all(color: ring, width: 2.5),
                boxShadow: const <BoxShadow>[
                  BoxShadow(
                    color: Color(0x40000000),
                    blurRadius: 4,
                    offset: Offset(0, 1),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
