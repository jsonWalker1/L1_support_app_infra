-- ============================================
-- L1 Support Manager - Seed Data (Test Data)
-- ============================================

-- Vložení testovacích ticketů
INSERT INTO tickets (title, description, location, priority, status, deadline, notes) VALUES
('Problém s tiskárnou', 'Tiskárna v kanceláři nefunguje, nejde tisknout dokumenty', 'Místnost 205', 'high', 'open', '2026-01-08 14:00:00', NULL),
('Nefungující WiFi', 'WiFi síť se neustále odpojuje v konferenční místnosti', 'Konferenční místnost A', 'normal', 'in-progress', '2026-01-09 10:00:00', 'Kontroloval jsem router, vypadá v pořádku'),
('Aktualizace softwaru', 'Potřebuji aktualizovat Office na novější verzi', 'Místnost 102', 'low', 'open', '2026-01-10 16:00:00', NULL),
('Zaseknutý projektor', 'Projektor v zasedací místnosti se nezapíná', 'Zasedací místnost B', 'urgent', 'open', '2026-01-07 15:30:00', 'Důležité pro zítřejší prezentaci'),
('Nový počítač', 'Nastavení nového počítače pro nového zaměstnance', 'Místnost 301', 'normal', 'resolved', '2026-01-05 12:00:00', 'Hotovo, počítač je připraven k použití'),
('Problém s monitorem', 'Monitor bliká a zobrazuje barevné pruhy', 'Místnost 150', 'high', 'in-progress', '2026-01-08 11:00:00', 'Pravděpodobně vadný kabel'),
('Instalace softwaru', 'Potřebuji nainstalovat Adobe Creative Suite', 'Místnost 208', 'normal', 'open', '2026-01-12 14:00:00', NULL),
('Změna hesla', 'Zapomněl jsem heslo k účtu, potřebuji reset', 'Místnost 105', 'low', 'resolved', '2026-01-06 09:00:00', 'Heslo bylo resetováno');

-- Vložení kalendářových událostí
INSERT INTO calendar_events (ticket_id, event_date, event_time) VALUES
(1, '2026-01-08', '14:00:00'),
(2, '2026-01-09', '10:00:00'),
(3, '2026-01-10', '16:00:00'),
(4, '2026-01-07', '15:30:00'),
(6, '2026-01-08', '11:00:00'),
(7, '2026-01-12', '14:00:00');

