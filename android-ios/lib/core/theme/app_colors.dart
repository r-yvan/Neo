/// Design tokens for the Neo visual system.
///
/// Rules enforced here:
///  * Exactly one accent colour — [AppColors.accent] (coral pink-red).
///  * Every neutral is a true grey (no colour cast whatsoever).
///  * British spelling for "grey" everywhere.
library;

import 'package:flutter/material.dart';

@immutable
class AppColors {
  const AppColors._();

  // ---------------------------------------------------------------- accent
  /// The single brand accent — punchy pink-red coral. Used for primary
  /// actions, active states, progress indicators, focus rings and links.
  static const Color accent = Color(0xFFF4442E);

  /// Accent pressed / active state.
  static const Color accentPressed = Color(0xFFD63320);

  /// Very low-alpha accent wash for selected chips and soft backgrounds.
  static const Color accentSoft = Color(0x14F4442E);
  static const Color accentSofter = Color(0x0AF4442E);

  /// The lit and shaded ends of the coral, used only inside [AppGradients]
  /// (they are the same hue as [accent], so the one-accent rule holds).
  static const Color accentLight = Color(0xFFFF6B4F);
  static const Color accentDeep = Color(0xFFD9341F);

  // --------------------------------------------------------------- greys
  // Pure neutral ramp, light to dark.
  static const Color grey50 = Color(0xFFFAFAFA);
  static const Color grey100 = Color(0xFFF5F5F5);
  static const Color grey150 = Color(0xFFEFEFEF);
  static const Color grey200 = Color(0xFFE5E5E5);
  static const Color grey300 = Color(0xFFD4D4D4);
  static const Color grey400 = Color(0xFFA3A3A3);
  static const Color grey500 = Color(0xFF737373);
  static const Color grey600 = Color(0xFF525252);
  static const Color grey700 = Color(0xFF404040);
  static const Color grey800 = Color(0xFF262626);
  static const Color grey850 = Color(0xFF1F1F1F);
  static const Color grey900 = Color(0xFF171717);
  static const Color grey950 = Color(0xFF0F0F0F);

  // ------------------------------------------------------------ semantics
  static const Color success = Color(0xFF16A34A);
  static const Color successSoft = Color(0x1A16A34A);
  static const Color warning = Color(0xFFD97706);
  static const Color warningSoft = Color(0x1AD97706);
  static const Color danger = Color(0xFFDC2626);
  static const Color dangerSoft = Color(0x1ADC2626);
  static const Color star = Color(0xFFF59E0B);

  // --------------------------------------------------------------- dark
  static const Color darkBackground = Color(0xFF0F0F0F);
  static const Color darkSurface = Color(0xFF1A1A1A);
  static const Color darkSurfaceRaised = Color(0xFF242424);
  static const Color darkBorder = Color(0xFF303030);

  // ---------------------------------------------------------------- ink
  /// Near-black "spotlight" surfaces (earnings, promos, splash). They stay
  /// dark in both themes so the coral glow always has something to light.
  static const Color ink = Color(0xFF111111);
  static const Color inkRaised = Color(0xFF1C1C1C);
  static const Color inkLine = Color(0xFF2E2E2E);
}

/// Gradients drawn from the app icon. Coral only, never a second hue.
@immutable
class AppGradients {
  const AppGradients._();

  /// Primary actions, the selected tab and selected chips.
  static const LinearGradient accent = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: <Color>[AppColors.accentLight, AppColors.accent, AppColors.accentDeep],
    stops: <double>[0, 0.55, 1],
  );

  /// Bottom scrim that keeps white text legible over photos.
  static const LinearGradient photoScrim = LinearGradient(
    begin: Alignment.topCenter,
    end: Alignment.bottomCenter,
    colors: <Color>[Color(0x00000000), Color(0x8C000000)],
  );

  /// Soft coral light that sits behind hero content.
  static RadialGradient glow({
    Alignment center = Alignment.topRight,
    double radius = 1.0,
    double strength = 0.22,
  }) =>
      RadialGradient(
        center: center,
        radius: radius,
        colors: <Color>[
          AppColors.accent.withValues(alpha: strength),
          AppColors.accent.withValues(alpha: strength * 0.35),
          AppColors.accent.withValues(alpha: 0),
        ],
        stops: const <double>[0, 0.45, 1],
      );
}

/// Corner radii. Everything sits in the 12–16px band described by the brand
/// guidelines; pills use [AppRadii.pill].
@immutable
class AppRadii {
  const AppRadii._();

  static const double sm = 10;
  static const double md = 14;
  static const double lg = 16;
  static const double xl = 22;
  static const double pill = 999;

  static const BorderRadius smAll = BorderRadius.all(Radius.circular(sm));
  static const BorderRadius mdAll = BorderRadius.all(Radius.circular(md));
  static const BorderRadius lgAll = BorderRadius.all(Radius.circular(lg));
  static const BorderRadius xlAll = BorderRadius.all(Radius.circular(xl));
  static const BorderRadius pillAll = BorderRadius.all(Radius.circular(pill));
}

/// Spacing scale — a 4pt grid.
@immutable
class AppSpacing {
  const AppSpacing._();

  static const double xxs = 4;
  static const double xs = 8;
  static const double sm = 12;
  static const double md = 16;
  static const double lg = 20;
  static const double xl = 24;
  static const double xxl = 32;
  static const double xxxl = 48;

  static const EdgeInsets screen = EdgeInsets.symmetric(horizontal: 20);
  static const EdgeInsets card = EdgeInsets.all(16);
}

/// Elevation presets. Very soft, greyscale only — no tinted shadows.
@immutable
class AppShadows {
  const AppShadows._();

  static const List<BoxShadow> none = [];

  static const List<BoxShadow> card = [
    BoxShadow(
      color: Color(0x0F000000),
      blurRadius: 18,
      offset: Offset(0, 6),
      spreadRadius: -6,
    ),
    BoxShadow(
      color: Color(0x0A000000),
      blurRadius: 3,
      offset: Offset(0, 1),
    ),
  ];

  static const List<BoxShadow> raised = [
    BoxShadow(
      color: Color(0x14000000),
      blurRadius: 28,
      offset: Offset(0, 12),
      spreadRadius: -10,
    ),
  ];

  static const List<BoxShadow> accent = [
    BoxShadow(
      color: Color(0x33F4442E),
      blurRadius: 20,
      offset: Offset(0, 8),
      spreadRadius: -6,
    ),
  ];

  /// Stronger coral glow under primary buttons and the active tab.
  static const List<BoxShadow> glow = [
    BoxShadow(
      color: Color(0x59F4442E),
      blurRadius: 24,
      offset: Offset(0, 10),
      spreadRadius: -8,
    ),
  ];

  /// Floating bars (tab bar, booking bar) that hover over scrolling content.
  static const List<BoxShadow> floating = [
    BoxShadow(
      color: Color(0x1F000000),
      blurRadius: 32,
      offset: Offset(0, 14),
      spreadRadius: -10,
    ),
    BoxShadow(
      color: Color(0x0A000000),
      blurRadius: 4,
      offset: Offset(0, 1),
    ),
  ];
}