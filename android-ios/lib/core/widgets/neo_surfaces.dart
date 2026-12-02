/// Expressive surfaces shared by the main screens: mono eyebrows, split
/// headlines, the coral glow, near-black "spotlight" cards and glass controls
/// that sit on top of photos.
///
/// They follow the same rules as the rest of the design system: coral is the
/// only hue, neutrals are true greys, and every effect is driven by tokens in
/// `app_colors.dart`.
library;

import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_typography.dart';

// ------------------------------------------------------------------- text

/// Uppercase mono label that introduces a section, e.g. `POPULAR · THIS WEEK`.
class Eyebrow extends StatelessWidget {
  const Eyebrow(this.text, {super.key, this.colour, this.dot = false});

  final String text;

  /// Defaults to the accent.
  final Color? colour;

  /// Adds a small glowing dot before the label (used for "live" content).
  final bool dot;

  @override
  Widget build(BuildContext context) {
    final Color c = colour ?? AppColors.accent;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        if (dot) ...<Widget>[
          Container(
            width: 6,
            height: 6,
            decoration: BoxDecoration(
              color: c,
              shape: BoxShape.circle,
              boxShadow: <BoxShadow>[
                BoxShadow(color: c.withValues(alpha: 0.6), blurRadius: 6),
              ],
            ),
          ),
          const SizedBox(width: 8),
        ],
        Flexible(
          child: Text(
            text.toUpperCase(),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: AppTypography.eyebrow.copyWith(color: c),
          ),
        ),
      ],
    );
  }
}

/// A headline whose first words are muted and the rest strong, the same
/// two-tone treatment as the web hero ("Plan the party, not the hunt.").
///
/// The split happens at the word boundary nearest the middle, so it works for
/// every language without extra strings.
class SplitHeadline extends StatelessWidget {
  const SplitHeadline(
    this.text, {
    super.key,
    this.style,
    this.textAlign,
    this.mutedColour,
    this.lineBreak = false,
  });

  final String text;
  final TextStyle? style;
  final TextAlign? textAlign;
  final Color? mutedColour;

  /// Puts the strong part on its own line even when the split is a space.
  final bool lineBreak;

  /// Splits [text] into `(muted, separator, strong)`. A deliberate line
  /// break always wins; otherwise the space nearest the middle is used.
  /// Single words stay strong.
  static (String, String, String) split(String text) {
    final String t = text.trim();
    final int newline = t.indexOf('\n');
    if (newline > 0) {
      return (t.substring(0, newline), '\n', t.substring(newline + 1));
    }
    final List<int> spaces = <int>[
      for (int i = 0; i < t.length; i++)
        if (t[i] == ' ') i,
    ];
    if (spaces.isEmpty) return ('', '', t);
    final double middle = t.length / 2;
    int best = spaces.first;
    for (final int s in spaces) {
      if ((s - middle).abs() < (best - middle).abs()) best = s;
    }
    return (t.substring(0, best), ' ', t.substring(best + 1));
  }

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final TextStyle base = style ?? theme.textTheme.displayMedium!;
    final Color muted = mutedColour ??
        (theme.brightness == Brightness.dark
            ? AppColors.grey600
            : AppColors.grey400);
    final (String first, String sep, String rest) = split(text);
    return Text.rich(
      TextSpan(
        children: <InlineSpan>[
          if (first.isNotEmpty)
            TextSpan(
              text: '$first${lineBreak ? '\n' : sep}',
              style: TextStyle(color: muted),
            ),
          TextSpan(text: rest),
        ],
      ),
      style: base,
      textAlign: textAlign,
    );
  }
}

// ----------------------------------------------------------------- headers

/// Large-title header shared by the four main tabs: an optional eyebrow, the
/// title and trailing actions (notifications, avatar…).
class TabHeader extends StatelessWidget {
  const TabHeader({
    super.key,
    required this.title,
    this.eyebrow,
    this.actions = const <Widget>[],
    this.split = false,
    this.padding = const EdgeInsets.fromLTRB(20, 10, 20, 0),
  });

  final String title;
  final String? eyebrow;
  final List<Widget> actions;

  /// Renders the title as a [SplitHeadline].
  final bool split;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    final TextStyle style = theme.textTheme.displayMedium!;
    return Padding(
      padding: padding,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: <Widget>[
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: <Widget>[
                if (eyebrow != null) ...<Widget>[
                  Eyebrow(eyebrow!),
                  const SizedBox(height: 8),
                ],
                if (split)
                  SplitHeadline(title, style: style, lineBreak: true)
                else
                  Text(title, style: style),
              ],
            ),
          ),
          for (final Widget action in actions) ...<Widget>[
            const SizedBox(width: 8),
            action,
          ],
        ],
      ),
    );
  }
}

/// Round, bordered icon button used in tab headers (notifications, map,
/// refresh). Optionally shows a coral count badge.
class HeaderIconButton extends StatelessWidget {
  const HeaderIconButton({
    super.key,
    required this.icon,
    required this.onPressed,
    this.tooltip,
    this.badge = 0,
    this.size = 44,
  });

  final IconData icon;
  final VoidCallback? onPressed;
  final String? tooltip;
  final int badge;
  final double size;

  @override
  Widget build(BuildContext context) {
    final ThemeData theme = Theme.of(context);
    Widget glyph = Icon(icon, size: 21, color: theme.colorScheme.onSurface);
    if (badge > 0) {
      glyph = Badge(
        backgroundColor: AppColors.accent,
        textColor: Colors.white,
        label: Text(badge > 99 ? '99+' : '$badge'),
        child: glyph,
      );
    }
    final Widget button = SizedBox(
      width: size,
      height: size,
      child: Material(
        color: theme.colorScheme.surface,
        shape: CircleBorder(side: BorderSide(color: theme.colorScheme.outline)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(onTap: onPressed, child: Center(child: glyph)),
      ),
    );
    return tooltip == null ? button : Tooltip(message: tooltip!, child: button);
  }
}

// ------------------------------------------------------------------ light

/// Paints a soft coral light within its bounds. Put it in a [Stack] behind
/// hero content, or use [SpotlightCard] for the dark version.
class GlowBackdrop extends StatelessWidget {
  const GlowBackdrop({
    super.key,
    this.center = Alignment.topRight,
    this.radius = 1.0,
    this.strength,
  });

  final Alignment center;
  final double radius;

  /// Defaults to a gentler value in light mode than in dark mode.
  final double? strength;

  @override
  Widget build(BuildContext context) {
    final bool dark = Theme.of(context).brightness == Brightness.dark;
    return IgnorePointer(
      child: DecoratedBox(
        decoration: BoxDecoration(
          gradient: AppGradients.glow(
            center: center,
            radius: radius,
            strength: strength ?? (dark ? 0.26 : 0.12),
          ),
        ),
      ),
    );
  }
}

/// Wraps a piece of artwork with a soft coral glow that spills past its
/// edges (used behind the auth illustrations).
class GlowHalo extends StatelessWidget {
  const GlowHalo({super.key, required this.child, this.spread = 56});

  final Widget child;
  final double spread;

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      alignment: Alignment.center,
      children: <Widget>[
        Positioned(
          left: -spread,
          right: -spread,
          top: -spread,
          bottom: -spread * 0.6,
          child: const GlowBackdrop(center: Alignment.center, radius: 0.62),
        ),
        child,
      ],
    );
  }
}

/// The faint square grid the web app draws behind panels ("grid paper").
class GridPaperPainter extends CustomPainter {
  const GridPaperPainter({required this.colour, this.spacing = 22});

  final Color colour;
  final double spacing;

  @override
  void paint(Canvas canvas, Size size) {
    final Paint p = Paint()
      ..color = colour
      ..strokeWidth = 1;
    for (double x = spacing; x < size.width; x += spacing) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), p);
    }
    for (double y = spacing; y < size.height; y += spacing) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), p);
    }
  }

  @override
  bool shouldRepaint(GridPaperPainter oldDelegate) =>
      oldDelegate.colour != colour || oldDelegate.spacing != spacing;
}

/// Near-black card lit by a coral glow: the app's "spotlight" surface, used
/// for earnings, promos and other moments that deserve weight. It stays dark
/// in both themes; put light text on it.
class SpotlightCard extends StatelessWidget {
  const SpotlightCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
    this.onTap,
    this.glowCenter = Alignment.topRight,
    this.glowStrength = 0.55,
    this.radius = AppRadii.xl,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;
  final Alignment glowCenter;
  final double glowStrength;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final BorderRadius br = BorderRadius.circular(radius);
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: br,
        boxShadow: AppShadows.raised,
      ),
      child: ClipRRect(
        borderRadius: br,
        child: Stack(
          children: <Widget>[
            const Positioned.fill(child: ColoredBox(color: AppColors.ink)),
            Positioned.fill(
              child: CustomPaint(
                painter: GridPaperPainter(
                  colour: Colors.white.withValues(alpha: 0.035),
                ),
              ),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: AppGradients.glow(
                    center: glowCenter,
                    radius: 1.15,
                    strength: glowStrength,
                  ),
                ),
              ),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  borderRadius: br,
                  border: Border.all(color: Colors.white.withValues(alpha: 0.07)),
                ),
              ),
            ),
            Material(
              type: MaterialType.transparency,
              child: InkWell(
                onTap: onTap,
                splashColor: Colors.white.withValues(alpha: 0.06),
                highlightColor: Colors.white.withValues(alpha: 0.03),
                child: Padding(padding: padding, child: child),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ------------------------------------------------------------------ glass

/// Round translucent button for controls that sit on top of photos.
class GlassIconButton extends StatelessWidget {
  const GlassIconButton({
    super.key,
    required this.icon,
    required this.onPressed,
    this.tooltip,
    this.size = 40,
    this.iconSize = 20,
    this.iconColour,
  });

  final IconData icon;
  final VoidCallback? onPressed;
  final String? tooltip;
  final double size;
  final double iconSize;
  final Color? iconColour;

  @override
  Widget build(BuildContext context) {
    final bool dark = Theme.of(context).brightness == Brightness.dark;
    final Widget button = DecoratedBox(
      decoration: const BoxDecoration(
        shape: BoxShape.circle,
        boxShadow: AppShadows.card,
      ),
      child: SizedBox(
        width: size,
        height: size,
        child: Material(
          color: dark
              ? const Color(0xD91A1A1A)
              : Colors.white.withValues(alpha: 0.92),
          shape: const CircleBorder(),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onPressed,
            child: Icon(
              icon,
              size: iconSize,
              color: iconColour ?? (dark ? Colors.white : AppColors.grey900),
            ),
          ),
        ),
      ),
    );
    return tooltip == null ? button : Tooltip(message: tooltip!, child: button);
  }
}

/// Small pill for labels on top of photos (price, category, photo count).
class GlassPill extends StatelessWidget {
  const GlassPill({
    super.key,
    required this.child,
    this.dark = true,
    this.padding = const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
  });

  final Widget child;

  /// Dark glass (white text) or light glass (dark text).
  final bool dark;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: dark
            ? Colors.black.withValues(alpha: 0.58)
            : Colors.white.withValues(alpha: 0.92),
        borderRadius: AppRadii.pillAll,
        border: Border.all(
          color: dark
              ? Colors.white.withValues(alpha: 0.12)
              : Colors.black.withValues(alpha: 0.04),
        ),
      ),
      child: DefaultTextStyle.merge(
        style: TextStyle(color: dark ? Colors.white : AppColors.grey900),
        child: IconTheme.merge(
          data: IconThemeData(color: dark ? Colors.white : AppColors.accent),
          child: child,
        ),
      ),
    );
  }
}

/// Coral gradient pill used for "Boosted"/featured placement.
class AccentPill extends StatelessWidget {
  const AccentPill({super.key, required this.label, this.icon});

  final String label;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
      decoration: const BoxDecoration(
        gradient: AppGradients.accent,
        borderRadius: AppRadii.pillAll,
        boxShadow: AppShadows.accent,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          if (icon != null) ...<Widget>[
            Icon(icon, size: 12, color: Colors.white),
            const SizedBox(width: 3),
          ],
          Text(
            label,
            style: AppTypography.labelSmall.copyWith(color: Colors.white),
          ),
        ],
      ),
    );
  }
}

// ------------------------------------------------------------------ motion

/// Shrinks its child slightly while a pointer is down, for tactile cards.
class PressableScale extends StatefulWidget {
  const PressableScale({super.key, required this.child, this.scale = 0.97});

  final Widget child;
  final double scale;

  @override
  State<PressableScale> createState() => _PressableScaleState();
}

class _PressableScaleState extends State<PressableScale> {
  bool _down = false;

  void _set(bool v) {
    if (_down != v) setState(() => _down = v);
  }

  @override
  Widget build(BuildContext context) {
    final bool reduce = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Listener(
      onPointerDown: (_) => _set(true),
      onPointerUp: (_) => _set(false),
      onPointerCancel: (_) => _set(false),
      child: AnimatedScale(
        scale: _down && !reduce ? widget.scale : 1,
        duration: Duration(milliseconds: _down ? 90 : 180),
        curve: Curves.easeOut,
        child: widget.child,
      ),
    );
  }
}

/// An icon inside a gradient core with soft concentric rings: the hero of
/// empty states and confirmations.
class HaloIcon extends StatelessWidget {
  const HaloIcon({super.key, required this.icon, this.size = 112});

  final IconData icon;
  final double size;

  @override
  Widget build(BuildContext context) {
    final bool dark = Theme.of(context).brightness == Brightness.dark;
    final double core = size * 0.54;
    return SizedBox(
      width: size,
      height: size,
      child: Stack(
        alignment: Alignment.center,
        children: <Widget>[
          Container(
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: RadialGradient(
                colors: <Color>[
                  AppColors.accent.withValues(alpha: dark ? 0.20 : 0.13),
                  AppColors.accent.withValues(alpha: 0),
                ],
              ),
            ),
          ),
          Container(
            width: size * 0.8,
            height: size * 0.8,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(
                color: AppColors.accent.withValues(alpha: dark ? 0.22 : 0.14),
              ),
            ),
          ),
          Container(
            width: core,
            height: core,
            decoration: const BoxDecoration(
              shape: BoxShape.circle,
              gradient: AppGradients.accent,
              boxShadow: AppShadows.glow,
            ),
            child: Icon(icon, color: Colors.white, size: core * 0.44),
          ),
        ],
      ),
    );
  }
}
