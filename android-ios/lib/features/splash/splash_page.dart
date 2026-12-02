import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

import '../../core/l10n/strings.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/neo_surfaces.dart';

/// Shown for the single frame while the stored session is validated.
class SplashPage extends StatelessWidget {
  const SplashPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.ink,
      body: Stack(
        children: <Widget>[
          Positioned.fill(
            child: CustomPaint(
              painter: GridPaperPainter(
                colour: Colors.white.withValues(alpha: 0.035),
                spacing: 28,
              ),
            ),
          ),
          const Positioned.fill(
            child: GlowBackdrop(
              center: Alignment(0, 0.15),
              radius: 0.75,
              strength: 0.42,
            ),
          ),
          Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                const BrandMark(size: 84),
                const SizedBox(height: AppSpacing.xl),
                Text(
                  'neo',
                  style: AppTypography.displayLarge.copyWith(
                    color: Colors.white,
                    fontSize: 40,
                    letterSpacing: -1.6,
                  ),
                ),
                const SizedBox(height: AppSpacing.xs),
                Text(
                  L10n.i.splashTagline,
                  textAlign: TextAlign.center,
                  style:
                      AppTypography.bodyMedium.copyWith(color: AppColors.grey400),
                ),
              ],
            ),
          ),
          const Positioned(
            left: 0,
            right: 0,
            bottom: 48,
            child: Center(
              child: Eyebrow('Kigali · Rwanda', colour: AppColors.grey500),
            ),
          ),
        ],
      ),
    );
  }
}

/// The RentIt app icon: an R cut in two, owner and renter. The same artwork as
/// the web app's icon (`web/public/icon.svg`).
class BrandMark extends StatelessWidget {
  const BrandMark({super.key, this.size = 48, this.glow = true});

  final double size;

  /// Soft coral light under the icon.
  final bool glow;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(size * 0.3),
        boxShadow: glow ? AppShadows.glow : null,
      ),
      child: SvgPicture.string(
        _kIconSvg,
        width: size,
        height: size,
        semanticsLabel: 'RentIt',
      ),
    );
  }
}

const String _kIconSvg = '''
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <path d="M256 0C466 0 512 46 512 256C512 466 466 512 256 512C46 512 0 466 0 256C0 46 46 0 256 0Z" fill="#F4442E"/>
  <path d="M148 104H296A76 76 0 0 1 296 256H220L372 408H296L148 260ZM148 290L266 408H148Z" fill="#FFFFFF"/>
</svg>
''';
