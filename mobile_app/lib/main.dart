import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'providers/parking_provider.dart';
import 'screens/splash_screen.dart';

void main() {
  runApp(const ParkifyApp());
}

class ParkifyApp extends StatelessWidget {
  const ParkifyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => ParkingProvider()),
      ],
      child: MaterialApp(
        title: 'Parkify',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          primarySwatch: Colors.blue,
          scaffoldBackgroundColor: const Color(0xFFF5F7FA), // Light Background
          textTheme: GoogleFonts.interTextTheme(
            Theme.of(context).textTheme.apply(
              bodyColor: const Color(0xFF1A202C), // Dark Grey Text
              displayColor: const Color(0xFF1A202C),
            ),
          ),
          colorScheme: ColorScheme.fromSwatch().copyWith(
            primary: const Color(0xFF3182CE), // Primary Blue
            secondary: const Color(0xFF38B2AC), // Teal
            background: const Color(0xFFF5F7FA),
          ),
          useMaterial3: true,
        ),
        home: const SplashScreen(),
      ),
    );
  }
}
