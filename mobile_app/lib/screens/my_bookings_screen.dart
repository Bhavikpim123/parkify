import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:qr_flutter/qr_flutter.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import 'ticket_screen.dart';

class MyBookingsScreen extends StatefulWidget {
  const MyBookingsScreen({super.key});

  @override
  State<MyBookingsScreen> createState() => _MyBookingsScreenState();
}

class _MyBookingsScreenState extends State<MyBookingsScreen> with SingleTickerProviderStateMixin {
  List<dynamic> _bookings = [];
  bool _isLoading = true;
  String? _error;
  late TabController _tabController;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _fetchBookings();
    // Refresh UI every minute for countdown
    _timer = Timer.periodic(const Duration(minutes: 1), (timer) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _fetchBookings() async {
    try {
      final token = await AuthService.getToken();
      if (token == null) {
        throw Exception('Not authenticated');
      }
      final bookings = await ApiService.getMyBookings(token);
      setState(() {
        _bookings = bookings;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA), // Light Background
      appBar: AppBar(
        title: Text('My Bookings', style: GoogleFonts.inter(fontWeight: FontWeight.bold, color: const Color(0xFF1A202C))),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios, color: Color(0xFF1A202C)),
          onPressed: () => Navigator.pop(context),
        ),
        bottom: TabBar(
          controller: _tabController,
          indicatorColor: const Color(0xFF3182CE),
          labelColor: const Color(0xFF3182CE),
          unselectedLabelColor: Colors.grey,
          labelStyle: GoogleFonts.inter(fontWeight: FontWeight.bold),
          tabs: const [
            Tab(text: 'Active'),
            Tab(text: 'Upcoming'),
            Tab(text: 'History'),
          ],
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator(color: Color(0xFF3182CE)))
          : _error != null
              ? Center(child: Text('Error: $_error', style: GoogleFonts.inter(color: Colors.red)))
              : TabBarView(
                  controller: _tabController,
                  children: [
                    _buildBookingList(type: 'active'),
                    _buildBookingList(type: 'upcoming'),
                    _buildBookingList(type: 'history'),
                  ],
                ),
    );
  }

  List<dynamic> _filterBookings(String type) {
    final now = DateTime.now();
    return _bookings.where((b) {
      final status = b['status'];
      final start = DateTime.parse(b['startTime']);
      final end = b['endTime'] != null ? DateTime.parse(b['endTime']) : start.add(const Duration(hours: 2));

      if (type == 'history') {
        return status == 'COMPLETED' || status == 'CANCELLED' || (now.isAfter(end) && status != 'PARKED');
      } else if (type == 'active') {
        return (status == 'CONFIRMED' || status == 'PARKED') && now.isAfter(start) && now.isBefore(end);
      } else if (type == 'upcoming') {
        return (status == 'CONFIRMED' || status == 'PENDING') && now.isBefore(start);
      }
      return false;
    }).toList();
  }

  Widget _buildBookingList({required String type}) {
    final filteredBookings = _filterBookings(type);

    if (filteredBookings.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.event_note, size: 64, color: Colors.grey[300]),
            const SizedBox(height: 16),
            Text(
              'No $type bookings',
              style: GoogleFonts.inter(color: Colors.grey[500]),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: filteredBookings.length,
      itemBuilder: (context, index) {
        final booking = filteredBookings[index];
        final isConfirmed = booking['status'] == 'CONFIRMED' || booking['status'] == 'PARKED';
        
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            boxShadow: [
              BoxShadow(
                color: Colors.grey.withOpacity(0.1),
                blurRadius: 10,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        booking['parkingId'] != null ? booking['parkingId']['name'] : 'Unknown Lot',
                        style: GoogleFonts.inter(fontWeight: FontWeight.bold, fontSize: 18, color: const Color(0xFF1A202C)),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: _getStatusColor(booking['status']).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: _getStatusColor(booking['status']).withOpacity(0.5)),
                      ),
                      child: Text(
                        booking['status'],
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: _getStatusColor(booking['status']),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    _buildInfoChip(Icons.local_parking, 'Slot ${booking['slot'] ?? 'TBD'}'),
                    const SizedBox(width: 12),
                    _buildInfoChip(Icons.directions_car, booking['vehicleNumber']),
                  ],
                ),
                 const SizedBox(height: 8),
                 Text(
                    '${_formatDate(booking['startTime'])} - ${_formatTime(booking['endTime'])}',
                    style: GoogleFonts.inter(color: Colors.grey[600], fontSize: 13),
                 ),

                const SizedBox(height: 12),
                
                // Countdown Timer for Active Bookings
                if (type == 'active') ...[
                    const Divider(),
                    Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                            const Icon(Icons.timer, color: Colors.orange, size: 20),
                            const SizedBox(width: 8),
                            Text(
                                _getRemainingTime(booking['endTime']),
                                style: GoogleFonts.inter(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.orange[800])
                            )
                        ],
                    ),
                ],

                const SizedBox(height: 12),
                
                if ((type == 'active' || type == 'upcoming') && isConfirmed) ...[
                  SizedBox(
                      width: double.infinity,
                      child: ElevatedButton.icon(
                          onPressed: () {
                              Navigator.push(context, MaterialPageRoute(builder: (context) => TicketScreen(bookingDetails: booking)));
                          },
                          icon: const Icon(Icons.confirmation_number_outlined),
                          label: const Text('View Ticket'),
                          style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.black,
                              foregroundColor: Colors.white,
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))
                          ),
                      ),
                  )
                ],
              ],
            ),
          ),
        );
      },
    );
  }

  String _formatDate(String dateStr) {
      final dt = DateTime.parse(dateStr).toLocal();
      return '${dt.day}/${dt.month} ${dt.hour}:${dt.minute.toString().padLeft(2, '0')}';
  }
  
  String _formatTime(String? dateStr) {
      if (dateStr == null) return '??:??';
      final dt = DateTime.parse(dateStr).toLocal();
      return '${dt.hour}:${dt.minute.toString().padLeft(2, '0')}';
  }

  String _getRemainingTime(String? endTimeStr) {
      if (endTimeStr == null) return "Unknown";
      final end = DateTime.parse(endTimeStr).toLocal();
      final now = DateTime.now();
      final diff = end.difference(now);

      if (diff.isNegative) return "Expired";
      return '${diff.inHours}h ${diff.inMinutes.remainder(60)}m left';
  }

  Widget _buildInfoChip(IconData icon, String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: const Color(0xFFF7FAFC),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          Icon(icon, size: 14, color: Colors.grey[600]),
          const SizedBox(width: 6),
          Text(
            label, // Ensure this is a string
            style: GoogleFonts.inter(color: Colors.grey[700], fontSize: 12),
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'CONFIRMED': return Colors.green;
      case 'PARKED': return Colors.blue;
      case 'COMPLETED': return Colors.grey;
      case 'CANCELLED': return Colors.red;
      default: return Colors.orange;
    }
  }
}
