import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  bool _notificationsEnabled = true;
  bool _satelliteMap = false;
  bool _darkMode = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        title: Text('Settings', style: GoogleFonts.inter(color: const Color(0xFF1A202C), fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
            icon: const Icon(Icons.arrow_back_ios, color: Color(0xFF1A202C)),
            onPressed: () => Navigator.pop(context),
        ),
        centerTitle: true,
      ),
      body: SingleChildScrollView(
         padding: const EdgeInsets.all(24),
         child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
                _buildSectionHeader('Preferences'),
                _buildToggleTile('Push Notifications', 'Receive updates about bookings', _notificationsEnabled, (val) {
                    setState(() => _notificationsEnabled = val);
                }),
                _buildToggleTile('Satellite Map', 'Show satellite imagery on home', _satelliteMap, (val) {
                    setState(() => _satelliteMap = val);
                }),
                _buildToggleTile('Dark Mode', 'Enable dark theme (Coming Soon)', _darkMode, (val) {
                    setState(() => _darkMode = val);
                }),

                const SizedBox(height: 30),
                _buildSectionHeader('Payment'),
                Container(
                    decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(15),
                        boxShadow: [BoxShadow(color: Colors.grey.withOpacity(0.05), blurRadius: 10)]
                    ),
                    child: Column(
                        children: [
                            ListTile(
                                leading: const Icon(Icons.credit_card, color: Colors.blue),
                                title: Text('Saved Cards', style: GoogleFonts.inter(fontWeight: FontWeight.w500)),
                                trailing: const Icon(Icons.arrow_forward_ios, size: 16, color: Colors.grey),
                                onTap: () {},
                            ),
                            const Divider(height: 1),
                            ListTile(
                                leading: const Icon(Icons.account_balance_wallet, color: Colors.purple),
                                title: Text('Linked Wallets', style: GoogleFonts.inter(fontWeight: FontWeight.w500)),
                                trailing: const Icon(Icons.arrow_forward_ios, size: 16, color: Colors.grey),
                                onTap: () {},
                            ),
                        ],
                    ),
                ),
            ],
         ),
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
      return Padding(
          padding: const EdgeInsets.only(bottom: 12, left: 4),
          child: Text(
              title,
              style: GoogleFonts.inter(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.grey[600], letterSpacing: 1),
          ),
      );
  }

  Widget _buildToggleTile(String title, String subtitle, bool value, Function(bool) onChanged) {
      return Container(
          margin: const EdgeInsets.only(bottom: 12),
          decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(15),
              boxShadow: [BoxShadow(color: Colors.grey.withOpacity(0.05), blurRadius: 10)]
          ),
          child: SwitchListTile(
              activeColor: const Color(0xFF3182CE),
              title: Text(title, style: GoogleFonts.inter(fontWeight: FontWeight.w600)),
              subtitle: Text(subtitle, style: GoogleFonts.inter(fontSize: 12, color: Colors.grey)),
              value: value,
              onChanged: onChanged,
          ),
      );
  }
}
