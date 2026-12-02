import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:eventneo/core/config/app_config.dart';
import 'package:eventneo/core/theme/app_theme.dart';
import 'package:eventneo/core/widgets/neo_widgets.dart';

void main() {
  group('AppConfig.mediaUrl', () {
    final String origin = AppConfig.apiOrigin;

    test('joins server paths to the API origin', () {
      expect(
        AppConfig.mediaUrl('/uploads/seed/chairs-1.jpg'),
        '$origin/uploads/seed/chairs-1.jpg',
      );
    });

    test('re-points uploads stamped with a LAN or loopback host', () {
      expect(
        AppConfig.mediaUrl('http://192.168.1.97:3000/uploads/a.jpg'),
        '$origin/uploads/a.jpg',
      );
      expect(
        AppConfig.mediaUrl('http://10.0.2.2:3000/uploads/b.png?v=2'),
        '$origin/uploads/b.png?v=2',
      );
      expect(
        AppConfig.mediaUrl('http://localhost:3000/uploads/c.jpg'),
        '$origin/uploads/c.jpg',
      );
    });

    test('leaves public URLs and other paths alone', () {
      const String cdn = 'https://cdn.example.com/uploads/a.jpg';
      expect(AppConfig.mediaUrl(cdn), cdn);
      const String lanOther = 'http://192.168.1.5/photos/a.jpg';
      expect(AppConfig.mediaUrl(lanOther), lanOther);
      expect(AppConfig.mediaUrl(''), '');
    });
  });

  group('SplitHeadline.split', () {
    test('prefers a deliberate line break', () {
      expect(
        SplitHeadline.split('Clear prices.\nNo surprises.'),
        ('Clear prices.', '\n', 'No surprises.'),
      );
    });

    test('splits at the space nearest the middle', () {
      expect(
        SplitHeadline.split('Find your event gear'),
        ('Find your', ' ', 'event gear'),
      );
    });

    test('keeps a single word strong', () {
      expect(SplitHeadline.split('Bookings'), ('', '', 'Bookings'));
    });
  });

  testWidgets('a compact NeoButton fits inside a Row', (WidgetTester tester) async {
    // Regression: the theme used Size.fromHeight, an infinite minimum width,
    // which broke every non-expanded button placed in a Row.
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.light(),
        home: Scaffold(
          body: Row(
            children: <Widget>[
              const Expanded(child: Text('Total for 1 day')),
              NeoButton(
                label: 'Request to book',
                expand: false,
                onPressed: () {},
              ),
            ],
          ),
        ),
      ),
    );

    expect(tester.takeException(), isNull);
    final Size size = tester.getSize(find.byType(FilledButton));
    expect(size.width, lessThan(400));
    expect(find.text('Total for 1 day'), findsOneWidget);
  });

  testWidgets('empty state and spotlight card render in both themes',
      (WidgetTester tester) async {
    for (final ThemeData theme in <ThemeData>[AppTheme.light(), AppTheme.dark()]) {
      await tester.pumpWidget(
        MaterialApp(
          theme: theme,
          home: Scaffold(
            body: ListView(
              children: <Widget>[
                const SpotlightCard(child: Eyebrow('Around Kigali', dot: true)),
                NeoEmptyState(
                  icon: Icons.search_off_rounded,
                  title: 'Nothing here',
                  message: 'Try another search.',
                  actionLabel: 'Clear',
                  onAction: () {},
                ),
              ],
            ),
          ),
        ),
      );
      expect(tester.takeException(), isNull);
      expect(find.text('AROUND KIGALI'), findsOneWidget);
      expect(find.text('Nothing here'), findsOneWidget);
    }
  });
}
