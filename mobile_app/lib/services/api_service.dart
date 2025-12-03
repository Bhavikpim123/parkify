import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

class ApiService {
  // IMPORTANT: Paste your Google IDX Backend URL here if running on IDX
  // Example: static const String baseUrl = 'https://your-idx-url.cluster.idx.dev';
  
  static String get baseUrl {
    if (kIsWeb) {
      return 'http://localhost:3000';
    } else {
      // Physical Device (Local IP)
      // Replace with your machine's IP if different
      return 'http://10.97.147.98:3000'; 
    }
  }

  static Future<List<dynamic>> getCities() async {
    final response = await http.get(Uri.parse('$baseUrl/api/cities'));
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load cities');
    }
  }

  static Future<List<dynamic>> getParking(String city) async {
    final response = await http.get(Uri.parse('$baseUrl/api/parking?city=$city'));
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load parking lots');
    }
  }

  static Future<Map<String, dynamic>> bookSlot(String userId, String parkingId, String vehicleNumber) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/book-slot'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'userId': userId,
        'parkingId': parkingId,
        'vehicleNumber': vehicleNumber,
      }),
    );

    if (response.statusCode == 201 || response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to book slot');
    }
  }
}
