-- ============================================
-- L1 Support Manager - Seed Data (Test Data)
-- ============================================

-- Test tickets
INSERT INTO tickets (title, description, location, priority, status, deadline, notes) VALUES
('Printer problem', 'The office printer does not work, documents cannot be printed', 'Room 205', 'high', 'open', '2026-01-08 14:00:00', NULL),
('WiFi not working', 'WiFi keeps disconnecting in the conference room', 'Conference room A', 'normal', 'in-progress', '2026-01-09 10:00:00', 'Checked the router, it looks fine'),
('Software update', 'I need a newer version of Office', 'Room 102', 'low', 'open', '2026-01-10 16:00:00', NULL),
('Projector stuck', 'The projector in the meeting room does not turn on', 'Meeting room B', 'urgent', 'open', '2026-01-07 15:30:00', 'Needed for a presentation tomorrow'),
('New computer', 'Set up a computer for a new employee', 'Room 301', 'normal', 'resolved', '2026-01-05 12:00:00', 'Done, the computer is ready to use'),
('Monitor problem', 'The monitor flickers and shows coloured stripes', 'Room 150', 'high', 'in-progress', '2026-01-08 11:00:00', 'Probably a faulty cable'),
('Software installation', 'I need Adobe Creative Suite installed', 'Room 208', 'normal', 'open', '2026-01-12 14:00:00', NULL),
('Password reset', 'I forgot my account password and need a reset', 'Room 105', 'low', 'resolved', '2026-01-06 09:00:00', 'The password was reset');

-- Calendar events
INSERT INTO calendar_events (ticket_id, event_date, event_time) VALUES
(1, '2026-01-08', '14:00:00'),
(2, '2026-01-09', '10:00:00'),
(3, '2026-01-10', '16:00:00'),
(4, '2026-01-07', '15:30:00'),
(6, '2026-01-08', '11:00:00'),
(7, '2026-01-12', '14:00:00');

