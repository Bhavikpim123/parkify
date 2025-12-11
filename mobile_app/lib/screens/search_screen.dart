import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../services/api_service.dart';
import '../providers/parking_provider.dart';

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final TextEditingController _searchController = TextEditingController();
  List<dynamic> _searchResults = [];
  bool _isLoading = false;

  void _performSearch(String query) async {
    if (query.isEmpty) {
      setState(() {
        _searchResults = [];
      });
      return;
    }

    setState(() {
      _isLoading = true;
    });

    try {
      final city = Provider.of<ParkingProvider>(context, listen: false).currentCity;
      final results = await ApiService.searchLandmarks(city, query);
      setState(() {
        _searchResults = results;
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Search failed: $e')),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 1,
        iconTheme: const IconThemeData(color: Colors.black),
        title: TextField(
          controller: _searchController,
          autofocus: true,
          decoration: InputDecoration(
            hintText: 'Search landmarks...',
            hintStyle: GoogleFonts.poppins(color: Colors.grey),
            border: InputBorder.none,
          ),
          style: GoogleFonts.poppins(color: Colors.black),
          onChanged: (value) {
            // Debounce could be added here
            _performSearch(value);
          },
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              itemCount: _searchResults.length,
              itemBuilder: (context, index) {
                final landmark = _searchResults[index];
                return ListTile(
                  leading: const Icon(Icons.location_on, color: Colors.red),
                  title: Text(landmark['name'], style: GoogleFonts.poppins(fontWeight: FontWeight.w600)),
                  subtitle: Text(landmark['type'] ?? 'Place', style: GoogleFonts.poppins(fontSize: 12)),
                  onTap: () {
                    // TODO: Filter parking lots by this landmark
                    Navigator.pop(context, landmark);
                  },
                );
              },
            ),
    );
  }
}
