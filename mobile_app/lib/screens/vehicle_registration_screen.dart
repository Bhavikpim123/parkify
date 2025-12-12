import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../services/auth_service.dart'; // Make sure this service exposes addVehicle
import 'home_screen.dart';

class VehicleRegistrationScreen extends StatefulWidget {
  final bool isInitial; // To show "Skip" logic or "Continue" logic

  const VehicleRegistrationScreen({super.key, this.isInitial = true});

  @override
  State<VehicleRegistrationScreen> createState() => _VehicleRegistrationScreenState();
}

class _VehicleRegistrationScreenState extends State<VehicleRegistrationScreen> {
  final _formKey = GlobalKey<FormState>();
  final _numberController = TextEditingController();
  final _modelController = TextEditingController();
  String _selectedType = 'Car';
  bool _isLoading = false;
  List<dynamic> _myVehicles = [];

  @override
  void initState() {
    super.initState();
    _fetchVehicles();
  }

  Future<void> _fetchVehicles() async {
    try {
      final vehicles = await AuthService.getVehicles();
      if (mounted) {
        setState(() => _myVehicles = vehicles);
        // If coming from login and already has vehicles, auto-redirect? 
        // No, maybe they want to add another. But logic in LoginScreen should handle that.
      }
    } catch (e) {
      print('Error fetching vehicles: $e');
    }
  }

  Future<void> _addVehicle() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _isLoading = true);

    try {
      await AuthService.addVehicle(
        _numberController.text.trim().toUpperCase(),
        _selectedType,
        _modelController.text.trim(),
      );
      
      _numberController.clear();
      _modelController.clear();
      await _fetchVehicles(); // Refresh list
      
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Vehicle Added Successfully!'), backgroundColor: Colors.green),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString()), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _continue() {
    if (_myVehicles.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please register at least one vehicle to continue.'), backgroundColor: Colors.orange),
      );
      return;
    }
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (context) => const HomeScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        title: Text(
          'Vehicle Registration',
          style: GoogleFonts.inter(fontWeight: FontWeight.bold),
        ),
        centerTitle: true,
        automaticallyImplyLeading: false, // Prevent going back to Login easily
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Let\'s set up your vehicle',
                style: GoogleFonts.poppins(
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                  color: const Color(0xFF1A202C),
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'You must add at least one vehicle to proceed.',
                style: GoogleFonts.inter(color: Colors.grey[600]),
              ),
              const SizedBox(height: 24),

              // Form
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  boxShadow: [
                    BoxShadow(color: Colors.black.withOpacity(0.05), blurRadius: 10, offset: const Offset(0, 4)),
                  ],
                ),
                child: Form(
                  key: _formKey,
                  child: Column(
                    children: [
                      // Vehicle Type Selector
                      Row(
                        children: [
                          Expanded(
                            child: GestureDetector(
                              onTap: () => setState(() => _selectedType = 'Car'),
                              child: Container(
                                padding: const EdgeInsets.symmetric(vertical: 12),
                                decoration: BoxDecoration(
                                  color: _selectedType == 'Car' ? const Color(0xFF3182CE).withOpacity(0.1) : Colors.grey[100],
                                  border: Border.all(
                                    color: _selectedType == 'Car' ? const Color(0xFF3182CE) : Colors.transparent,
                                  ),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Column(
                                  children: [
                                    Icon(Icons.directions_car, color: _selectedType == 'Car' ? const Color(0xFF3182CE) : Colors.grey),
                                    const SizedBox(height: 4),
                                    Text('Car', style: TextStyle(fontWeight: FontWeight.bold, color: _selectedType == 'Car' ? const Color(0xFF3182CE) : Colors.grey)),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: GestureDetector(
                              onTap: () => setState(() => _selectedType = 'Bike'),
                              child: Container(
                                padding: const EdgeInsets.symmetric(vertical: 12),
                                decoration: BoxDecoration(
                                  color: _selectedType == 'Bike' ? const Color(0xFF3182CE).withOpacity(0.1) : Colors.grey[100],
                                  border: Border.all(
                                    color: _selectedType == 'Bike' ? const Color(0xFF3182CE) : Colors.transparent,
                                  ),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Column(
                                  children: [
                                    Icon(Icons.two_wheeler, color: _selectedType == 'Bike' ? const Color(0xFF3182CE) : Colors.grey),
                                    const SizedBox(height: 4),
                                    Text('Bike', style: TextStyle(fontWeight: FontWeight.bold, color: _selectedType == 'Bike' ? const Color(0xFF3182CE) : Colors.grey)),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),

                      TextFormField(
                        controller: _numberController,
                        textCapitalization: TextCapitalization.characters,
                        decoration: const InputDecoration(
                          labelText: 'Vehicle Number (e.g. MH12AB1234)',
                          border: OutlineInputBorder(),
                          prefixIcon: Icon(Icons.confirmation_number_outlined),
                        ),
                        validator: (v) => v!.length < 4 ? 'Invalid Number' : null,
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _modelController,
                        decoration: const InputDecoration(
                          labelText: 'Model Name (e.g. Swift, City)',
                          border: OutlineInputBorder(),
                          prefixIcon: Icon(Icons.car_repair),
                        ),
                        validator: (v) => v!.isEmpty ? 'Required' : null,
                      ),
                      const SizedBox(height: 20),
                      SizedBox(
                        width: double.infinity,
                        child: ElevatedButton(
                          onPressed: _isLoading ? null : _addVehicle,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF3182CE),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(vertical: 14),
                          ),
                          child: _isLoading ? const CircularProgressIndicator(color: Colors.white) : const Text('Add Vehicle'),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 24),
              Text(
                'Added Vehicles (${_myVehicles.length}/5)',
                style: GoogleFonts.inter(fontWeight: FontWeight.bold, fontSize: 16),
              ),
              const SizedBox(height: 8),
              
              Expanded(
                child: _myVehicles.isEmpty 
                  ? Center(child: Text('No vehicles added yet', style: TextStyle(color: Colors.grey[400])))
                  : ListView.builder(
                      itemCount: _myVehicles.length,
                      itemBuilder: (ctx, i) {
                        final v = _myVehicles[i];
                        return Card(
                          margin: const EdgeInsets.only(bottom: 8),
                          child: ListTile(
                            leading: Icon(
                               v['type'] == 'Car' ? Icons.directions_car : Icons.two_wheeler,
                               color: const Color(0xFF3182CE)
                            ),
                            title: Text(v['vehicleNumber']),
                            subtitle: Text(v['modelName']),
                            trailing: IconButton(
                                icon: const Icon(Icons.delete, color: Colors.red),
                                onPressed: () async {
                                    // Delete logic calling AuthService
                                    await AuthService.deleteVehicle(v['_id']);
                                    _fetchVehicles();
                                },
                            ),
                          ),
                        );
                      },
                    ),
              ),

              ElevatedButton(
                onPressed: _myVehicles.isNotEmpty ? _continue : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.green[600],
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                child: const Text('Continue to App', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
