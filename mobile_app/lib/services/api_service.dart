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
      return 'http://172.23.80.16:3000'; 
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

  static Future<Map<String, dynamic>> initiateBooking(String userId, String parkingId, String vehicleNumber, String vehicleType, {String? bookingFor, String? startTime, String? endTime}) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/book-slot'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'userId': userId,
        'parkingId': parkingId,
        'vehicleNumber': vehicleNumber,
        'vehicleType': vehicleType,
        if (bookingFor != null) 'bookingFor': bookingFor,
        if (startTime != null) 'startTime': startTime,
        if (endTime != null) 'endTime': endTime,
      }),
    );

    if (response.statusCode == 201 || response.statusCode == 200) {
      print('API: Booking Initiated Success: ${response.body}');
      return json.decode(response.body);
    } else {
      print('API: Booking Initiation Failed: ${response.body}');
      throw Exception('Failed to initiate booking: ${response.body}');
    }
  }

  static Future<Map<String, dynamic>> verifyPayment(String orderId, String paymentId, String signature, String bookingId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/parking/verify'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({
        'razorpay_order_id': orderId,
        'razorpay_payment_id': paymentId,
        'razorpay_signature': signature,
        'bookingId': bookingId
      }),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      print('API: Payment Verification Failed: ${response.statusCode} - ${response.body}');
      throw Exception('Payment verification failed: ${response.statusCode} - ${response.body}');
    }
  }

  static Future<List<dynamic>> searchLandmarks(String city, String query) async {
    final response = await http.get(Uri.parse('$baseUrl/api/landmarks?city=$city&query=$query'));
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to search landmarks');
    }
  }
  static Future<Map<String, dynamic>> scanEntry(String qrData) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/entry/scan'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'qrData': qrData}),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Entry scan failed: ${response.body}');
    }
  }

  static Future<Map<String, dynamic>> checkPrice(String parkingId, String vehicleType) async {
    final response = await http.get(Uri.parse('$baseUrl/api/parking/price?parkingId=$parkingId&vehicleType=$vehicleType'));
    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to check price');
    }
  }
  static Future<List<dynamic>> getMyBookings(String token) async {
    final response = await http.get(
      Uri.parse('$baseUrl/api/bookings/my'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load bookings');
    }
  }

  static Future<Map<String, dynamic>> extendBooking(String bookingId, int minutes, String token) async {
    final response = await http.post(
      Uri.parse('$baseUrl/api/bookings/extend'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode({
        'bookingId': bookingId,
        'minutes': minutes,
      }),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to extend booking: ${response.body}');
    }
  }
}
