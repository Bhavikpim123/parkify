import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../services/auth_service.dart';

class MyVehiclesScreen extends StatefulWidget {
  const MyVehiclesScreen({super.key});

  @override
  State<MyVehiclesScreen> createState() => _MyVehiclesScreenState();
}

class _MyVehiclesScreenState extends State<MyVehiclesScreen> {
  bool _isLoading = true;
  List<dynamic> _vehicles = [];

  @override
  void initState() {
    super.initState();
    _fetchVehicles();
  }

  Future<void> _fetchVehicles() async {
    try {
      final vehicles = await AuthService.getVehicles();
      if (mounted) {
        setState(() {
          _vehicles = vehicles;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
           SnackBar(content: Text('Failed to load vehicles: $e')),
        );
      }
    }
  }

  void _addVehicle() {
    showDialog(
      context: context,
      builder: (context) => _VehicleDialog(onSave: _fetchVehicles),
    );
  }

  void _editVehicle(Map<String, dynamic> vehicle) {
    showDialog(
      context: context,
      builder: (context) => _VehicleDialog(
        onSave: _fetchVehicles,
        vehicle: vehicle,
      ),
    );
  }

  Future<void> _deleteVehicle(String id) async {
    try {
        await AuthService.deleteVehicle(id);
        _fetchVehicles();
    } catch (e) {
        ScaffoldMessenger.of(context).showSnackBar(
           SnackBar(content: Text('Failed to delete: $e')),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        title: Text('My Vehicles', style: GoogleFonts.inter(color: const Color(0xFF1A202C), fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios, color: Color(0xFF1A202C)),
          onPressed: () => Navigator.pop(context),
        ),
        centerTitle: true,
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : _vehicles.isEmpty 
            ? Center(child: Text('No vehicles found', style: GoogleFonts.inter(color: Colors.grey)))
            : ListView.builder(
                padding: const EdgeInsets.all(20),
                itemCount: _vehicles.length,
                itemBuilder: (context, index) {
                  final vehicle = _vehicles[index];
                  return Container(
                    margin: const EdgeInsets.only(bottom: 15),
                    padding: const EdgeInsets.all(15),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(15),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.grey.withOpacity(0.1),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: const Color(0xFFEBF8FF),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            vehicle['type'] == 'Car' ? Icons.directions_car : Icons.two_wheeler,
                            color: const Color(0xFF3182CE),
                            size: 30,
                          ),
                        ),
                        const SizedBox(width: 15),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                vehicle['modelName'] ?? 'Unknown Model',
                                style: GoogleFonts.inter(
                                  fontSize: 16,
                                  fontWeight: FontWeight.bold,
                                  color: const Color(0xFF1A202C),
                                ),
                              ),
                              Text(
                                vehicle['vehicleNumber'] ?? '',
                                style: GoogleFonts.inter(
                                  fontSize: 14,
                                  color: Colors.grey[600],
                                ),
                              ),
                            ],
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.edit, color: Colors.blueAccent),
                          onPressed: () => _editVehicle(vehicle),
                        ),
                        IconButton(
                          icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
                          onPressed: () => _deleteVehicle(vehicle['_id']),
                        ),
                      ],
                    ),
                  );
                },
              ),
      floatingActionButton: FloatingActionButton(
        onPressed: _addVehicle,
        backgroundColor: const Color(0xFF3182CE),
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}

class _VehicleDialog extends StatefulWidget {
    final VoidCallback onSave;
    final Map<String, dynamic>? vehicle; // If provided, we are in Edit mode

    const _VehicleDialog({required this.onSave, this.vehicle});

    @override
    __VehicleDialogState createState() => __VehicleDialogState();
}

class __VehicleDialogState extends State<_VehicleDialog> {
    final _numberController = TextEditingController();
    final _modelController = TextEditingController();
    String _type = 'Car';
    bool _loading = false;

    @override
    void initState() {
      super.initState();
      if (widget.vehicle != null) {
        _numberController.text = widget.vehicle!['vehicleNumber'];
        _modelController.text = widget.vehicle!['modelName'];
        _type = widget.vehicle!['type'];
      }
    }

    Future<void> _submit() async {
        setState(() => _loading = true);
        try {
            if (widget.vehicle == null) {
              // Add Mode
              await AuthService.addVehicle(
                  _numberController.text.trim().toUpperCase(),
                  _type,
                  _modelController.text.trim()
              );
            } else {
              // Edit Mode
              await AuthService.updateVehicle(
                  widget.vehicle!['_id'],
                  _numberController.text.trim().toUpperCase(),
                  _modelController.text.trim()
              );
            }
            widget.onSave();
            Navigator.pop(context);
        } catch (e) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
        } finally {
            if(mounted) setState(() => _loading = false);
        }
    }

    @override
    Widget build(BuildContext context) {
        final isEdit = widget.vehicle != null;
        return AlertDialog(
        backgroundColor: Colors.white,
        title: Text(isEdit ? 'Edit Vehicle' : 'Add New Vehicle', style: GoogleFonts.inter(fontWeight: FontWeight.bold)),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            DropdownButtonFormField<String>(
                value: _type,
                items: ['Car', 'Bike'].map((t) => DropdownMenuItem(value: t, child: Text(t))).toList(),
                onChanged: (v) => setState(() => _type = v!),
                decoration: const InputDecoration(labelText: 'Type'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _modelController,
              decoration: const InputDecoration(
                labelText: 'Vehicle Model',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _numberController,
              decoration: const InputDecoration(
                labelText: 'Vehicle Number',
                border: OutlineInputBorder(),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: _loading ? null : _submit,
            style: ElevatedButton.styleFrom(backgroundColor: const Color(0xFF3182CE)),
            child: _loading ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : Text(isEdit ? 'Update' : 'Add', style: const TextStyle(color: Colors.white)),
          ),
        ],
      );
    }
}
