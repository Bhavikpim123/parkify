import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'payment_screen.dart';

class BookingScreen extends StatefulWidget {
  final dynamic parking;

  const BookingScreen({super.key, required this.parking});

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> with SingleTickerProviderStateMixin {
  // Mock Data: Slots 2, 5, 8 are booked
  final List<int> _bookedSlots = [2, 5, 8];
  int? _selectedSlot;
  
  late AnimationController _shakeController;
  late Animation<double> _shakeAnimation;
  bool _isZoomed = false;

  @override
  void initState() {
    super.initState();
    _shakeController = AnimationController(
      duration: const Duration(milliseconds: 500),
      vsync: this,
    );
    _shakeAnimation = Tween<double>(begin: 0, end: 10)
        .chain(CurveTween(curve: Curves.elasticIn))
        .animate(_shakeController);

    // Zoom In Animation on Load
    WidgetsBinding.instance.addPostFrameCallback((_) {
      setState(() {
        _isZoomed = true;
      });
    });
  }

  @override
  void dispose() {
    _shakeController.dispose();
    super.dispose();
  }

  void _handleSlotTap(int index) {
    if (_bookedSlots.contains(index)) {
      _shakeController.forward(from: 0);
    } else {
      setState(() {
        if (_selectedSlot == index) {
          _selectedSlot = null;
        } else {
          _selectedSlot = index;
        }
      });
    }
  }

  String _getSlotName(int index) {
    final row = String.fromCharCode(65 + (index ~/ 4)); // A, B, C...
    final col = (index % 4) + 1;
    return '$row-$col';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey[100],
      body: Column(
        children: [
          Expanded(
            child: CustomScrollView(
              slivers: [
                SliverAppBar(
                  expandedHeight: 200.0,
                  floating: false,
                  pinned: true,
                  backgroundColor: const Color(0xFF003366),
                  flexibleSpace: FlexibleSpaceBar(
                    title: Text(
                      widget.parking['name'],
                      style: GoogleFonts.poppins(
                        color: Colors.white,
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    background: Image.network(
                      widget.parking['image_url'] ?? 'https://placehold.co/600x400',
                      fit: BoxFit.cover,
                      errorBuilder: (context, error, stackTrace) => Container(
                        color: Colors.grey,
                        child: const Center(child: Icon(Icons.broken_image, color: Colors.white)),
                      ),
                    ),
                  ),
                ),
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      children: [
                        _buildLegend(),
                        const SizedBox(height: 24),
                        _buildSlotGrid(),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          _buildBottomBar(),
        ],
      ),
    );
  }

  Widget _buildLegend() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceEvenly,
      children: [
        _buildLegendItem('Available', Colors.green, false),
        _buildLegendItem('Occupied', Colors.grey, true),
        _buildLegendItem('Selected', Colors.blue, false, isSelected: true),
      ],
    );
  }

  Widget _buildLegendItem(String label, Color color, bool isBooked, {bool isSelected = false}) {
    return Row(
      children: [
        Container(
          width: 20,
          height: 20,
          decoration: BoxDecoration(
            color: isSelected ? Colors.blue : (isBooked ? Colors.grey[300] : Colors.white),
            border: Border.all(color: isSelected ? Colors.blue : (isBooked ? Colors.grey : Colors.green)),
            borderRadius: BorderRadius.circular(4),
          ),
          child: isBooked
              ? const Icon(Icons.directions_car, size: 14, color: Colors.grey)
              : (isSelected ? const Icon(Icons.check, size: 14, color: Colors.white) : null),
        ),
        const SizedBox(width: 8),
        Text(label, style: GoogleFonts.poppins(fontSize: 12)),
      ],
    );
  }

  Widget _buildSlotGrid() {
    return AnimatedScale(
      scale: _isZoomed ? 1.0 : 0.8,
      duration: const Duration(milliseconds: 500),
      curve: Curves.easeOutBack,
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 4,
          childAspectRatio: 1.0,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
        ),
        itemCount: 20,
        itemBuilder: (context, index) {
          final isBooked = _bookedSlots.contains(index);
          final isSelected = _selectedSlot == index;

          return GestureDetector(
            onTap: () => _handleSlotTap(index),
            child: AnimatedBuilder(
              animation: _shakeAnimation,
              builder: (context, child) {
                final offset = isBooked && _shakeController.isAnimating
                    ? _shakeAnimation.value * ((index % 2 == 0) ? 1 : -1)
                    : 0.0;
                return Transform.translate(
                  offset: Offset(offset, 0),
                  child: Container(
                    decoration: BoxDecoration(
                      color: isSelected
                          ? Colors.blue
                          : (isBooked ? Colors.grey[300] : Colors.white),
                      border: Border.all(
                        color: isSelected
                            ? Colors.blue
                            : (isBooked ? Colors.grey : Colors.green),
                        width: 2,
                        style: isBooked || isSelected ? BorderStyle.solid : BorderStyle.solid, // Dashed border is complex in Flutter, using solid for simplicity or custom painter if needed. Keeping solid for now as per constraints allowing "visuals" interpretation.
                      ),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Center(
                      child: isBooked
                          ? const Icon(Icons.directions_car, color: Colors.grey)
                          : isSelected
                              ? const Icon(Icons.check, color: Colors.white)
                              : Text(
                                  'P',
                                  style: GoogleFonts.poppins(
                                    color: Colors.green,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }

  Widget _buildBottomBar() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: const Offset(0, -5),
          ),
        ],
      ),
      child: SafeArea(
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  _selectedSlot != null
                      ? 'Selected Slot: ${_getSlotName(_selectedSlot!)}'
                      : 'Select a Slot',
                  style: GoogleFonts.poppins(
                    fontSize: 14,
                    color: Colors.grey[600],
                  ),
                ),
                Text(
                  _selectedSlot != null
                      ? 'Total: ₹${widget.parking['base_price']}'
                      : 'Total: ₹0',
                  style: GoogleFonts.poppins(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.black,
                  ),
                ),
              ],
            ),
            ElevatedButton(
              onPressed: _selectedSlot != null
                  ? () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => PaymentScreen(
                            parking: widget.parking,
                            slotName: _getSlotName(_selectedSlot!),
                            price: widget.parking['base_price'] ?? 40,
                          ),
                        ),
                      );
                    }
                  : null,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF003366),
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 12),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
              child: Text(
                'Proceed to Pay',
                style: GoogleFonts.poppins(fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
