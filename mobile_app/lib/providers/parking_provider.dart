import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';

class ParkingProvider with ChangeNotifier {
  String _currentCity = 'Hinganghat';
  List<dynamic> _parkingList = [];
  bool _isLoading = false;

  String get currentCity => _currentCity;
  List<dynamic> get parkingList => _parkingList;
  bool get isLoading => _isLoading;

  ParkingProvider() {
    _loadCity();
  }

  Future<void> _loadCity() async {
    final prefs = await SharedPreferences.getInstance();
    _currentCity = prefs.getString('selected_city') ?? 'Hinganghat';
    notifyListeners();
    fetchParking(_currentCity);
  }

  Future<void> setCity(String city) async {
    _currentCity = city;
    notifyListeners();
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('selected_city', city);
    
    await fetchParking(city);
  }

  Future<void> fetchParking(String city) async {
    _isLoading = true;
    notifyListeners();

    try {
      _parkingList = await ApiService.getParking(city);
    } catch (e) {
      print('Error fetching parking: $e');
      _parkingList = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
