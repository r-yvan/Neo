/// Runtime configuration.
///
/// The API base URL can be supplied at build time so the same code can point
/// at a local backend, a staging host or production:
///
/// ```sh
/// flutter run --dart-define=API_BASE_URL=http://192.168.1.97:3000/api/v1
/// ```
///
/// When no override is given a sensible per-platform default is used:
///  * Web (Chrome)        → `http://localhost:3000/api/v1`
///  * Android emulator    → `http://10.0.2.2:3000/api/v1` (host loopback)
///  * iOS simulator/other → `http://localhost:3000/api/v1`
///
/// A **physical device** cannot reach `localhost`/`10.0.2.2`; always pass the
/// LAN IP of the machine running the API with `--dart-define` (see
/// `starter-cmds.md` at the repository root).
library;

import 'package:flutter/foundation.dart';

abstract final class AppConfig {
  static const String _override = String.fromEnvironment('API_BASE_URL');

  static String get apiBaseUrl {
    if (_override.isNotEmpty) return _override;
    if (kIsWeb) return 'http://localhost:3000/api/v1';
    if (defaultTargetPlatform == TargetPlatform.android) {
      return 'http://10.0.2.2:3000/api/v1';
    }
    return 'http://localhost:3000/api/v1';
  }

  /// Origin of the API (no `/api/v1`), used to resolve relative upload URLs.
  static String get apiOrigin {
    final Uri uri = Uri.parse(apiBaseUrl);
    return uri.replace(path: '', query: null).toString().replaceAll(RegExp(r'/$'), '');
  }

  /// Turns an image value from the API into a URL this device can load.
  ///
  ///  * `/uploads/…` paths (seed photos) are joined to [apiOrigin].
  ///  * Absolute `/uploads/…` URLs on a loopback or LAN host are re-pointed at
  ///    [apiOrigin]. The API stamps uploads with the host the uploader used
  ///    (`10.0.2.2`, `192.168.x.x`…), which other devices cannot reach.
  ///  * Anything else (CDN URLs, device file paths) is returned unchanged.
  static String mediaUrl(String source) {
    final String value = source.trim();
    if (value.isEmpty) return value;
    if (value.startsWith('/uploads/')) return '$apiOrigin$value';
    final Uri? uri = Uri.tryParse(value);
    if (uri == null || !uri.hasScheme || !uri.path.startsWith('/uploads/')) {
      return value;
    }
    if (!_isPrivateHost(uri.host)) return value;
    final String query = uri.hasQuery ? '?${uri.query}' : '';
    return '$apiOrigin${uri.path}$query';
  }

  static bool _isPrivateHost(String host) {
    if (host == 'localhost' || host == '10.0.2.2' || host.startsWith('127.')) {
      return true;
    }
    final List<int>? ip = _ipv4(host);
    if (ip == null) return false;
    return ip[0] == 10 ||
        (ip[0] == 192 && ip[1] == 168) ||
        (ip[0] == 172 && ip[1] >= 16 && ip[1] <= 31);
  }

  static List<int>? _ipv4(String host) {
    final List<String> parts = host.split('.');
    if (parts.length != 4) return null;
    final List<int> out = <int>[];
    for (final String p in parts) {
      final int? n = int.tryParse(p);
      if (n == null || n < 0 || n > 255) return null;
      out.add(n);
    }
    return out;
  }

  /// Chat is REST + short polling: the backend exposes no websocket gateway.
  static const Duration chatPollInterval = Duration(seconds: 12);

  /// How often the shell refreshes unread badges (chat + notifications).
  static const Duration badgePollInterval = Duration(seconds: 30);

  /// Access tokens live 15 minutes; refresh a little before that.
  static const Duration tokenRefreshLeeway = Duration(minutes: 1);

  /// How long an in-memory cache stays warm before a refetch is forced.
  static const Duration cacheTtl = Duration(minutes: 5);

  static const int pageSize = 20;

  /// Map tiles. The default is the standard OpenStreetMap server (no key),
  /// recoloured on the client to the app's grey palette (and inverted for
  /// dark mode). OSM's tile policy only allows light use, so production
  /// builds should point at a provider you have a plan with, e.g.:
  ///   --dart-define=MAP_TILES_LIGHT=https://api.maptiler.com/maps/dataviz/{z}/{x}/{y}.png?key=KEY
  ///   --dart-define=MAP_TILES_DARK=https://api.maptiler.com/maps/dataviz-dark/{z}/{x}/{y}.png?key=KEY
  /// Custom tiles are shown as-is (no recolouring).
  static const String mapTilesLight = String.fromEnvironment(
    'MAP_TILES_LIGHT',
    defaultValue: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  );

  /// Optional dedicated dark style; empty means "reuse light tiles".
  static const String mapTilesDark = String.fromEnvironment('MAP_TILES_DARK');

  /// True when using the default OSM tiles, which the app recolours.
  static const bool mapTilesRecolour = !bool.hasEnvironment('MAP_TILES_LIGHT');

  /// Credit line required by the tile source.
  static const String mapAttribution = String.fromEnvironment(
    'MAP_ATTRIBUTION',
    defaultValue: '© OpenStreetMap contributors',
  );

  /// Kigali city centre — fallback origin for the "Near you" rail when the
  /// device location is unknown.
  static const double defaultLatitude = -1.9441;
  static const double defaultLongitude = 30.0619;
}
