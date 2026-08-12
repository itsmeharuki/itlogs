<?php

namespace Database\Seeders;

use App\Actions\CreateEggBatchAction;
use App\Actions\TransferCustodyAction;
use App\Actions\TriggerRecallAction;
use App\Models\EggBatch;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * All batch minting/transfer/recall flows run through the real Actions,
     * so the mock Besu ledger is populated with anchors that the consumer
     * verification page can validate against.
     */
    public function run(): void
    {
        $farm = User::create([
            'name' => 'Solano Hillside Poultry Farm',
            'email' => 'farm@itlogs.test',
            'password' => 'password123',
            'role' => User::ROLE_FARM,
            'email_verified_at' => now(),
        ]);

        $driver = User::create([
            'name' => 'Tri-Star Cold Logistics - Driver Mario',
            'email' => 'driver@itlogs.test',
            'password' => 'password123',
            'role' => User::ROLE_LOGISTICS,
            'email_verified_at' => now(),
        ]);

        $retail = User::create([
            'name' => 'Puregold Supermarket - Branch 12',
            'email' => 'retail@itlogs.test',
            'password' => 'password123',
            'role' => User::ROLE_RETAIL,
            'email_verified_at' => now(),
        ]);

        $auditor = User::create([
            'name' => 'DA Bureau of Animal Industry Inspector',
            'email' => 'auditor@itlogs.test',
            'password' => 'password123',
            'role' => User::ROLE_AUDITOR,
            'email_verified_at' => now(),
        ]);

        $create = fn (array $attrs): EggBatch => app(CreateEggBatchAction::class)->handle($attrs, $farm);
        $pickup = fn (EggBatch $batch, array $metrics): EggBatch => app(TransferCustodyAction::class)
            ->accept($batch, $driver, EggBatch::STATUS_IN_TRANSIT, $metrics);
        $receive = fn (EggBatch $batch, array $metrics): EggBatch => app(TransferCustodyAction::class)
            ->accept($batch, $retail, EggBatch::STATUS_ON_SHELF, $metrics);
        $reject = fn (EggBatch $batch, string $reason, array $metrics): EggBatch => app(TransferCustodyAction::class)
            ->reject($batch, $driver, $reason, $metrics);
        $recall = fn (EggBatch $batch, string $reason): EggBatch => app(TriggerRecallAction::class)
            ->handle($batch, $auditor, $reason);

        // --- CREATED (awaiting pickup) ---
        $create([
            'laying_date' => now()->subDay()->toDateString(),
            'laying_time_batch' => '07:00',
            'quantity_trays' => 40,
            'egg_grade' => 'LARGE',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-101',
            'coop_number' => 'A-2',
            'hen_age_weeks' => 32,
            'health_cert_no' => 'VC-2026-0142',
        ]);

        $create([
            'laying_date' => now()->toDateString(),
            'laying_time_batch' => '14:30',
            'quantity_trays' => 25,
            'egg_grade' => 'MEDIUM',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-101',
            'coop_number' => 'A-3',
            'hen_age_weeks' => 32,
            'health_cert_no' => 'VC-2026-0143',
        ]);

        // --- IN TRANSIT (driver has custody) ---
        $inTransit = $create([
            'laying_date' => now()->subDays(2)->toDateString(),
            'laying_time_batch' => '06:30',
            'quantity_trays' => 60,
            'egg_grade' => 'XL',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-204',
            'coop_number' => 'B-1',
            'hen_age_weeks' => 45,
            'health_cert_no' => 'VC-2026-0108',
        ]);
        $pickup($inTransit, [
            'temperature_celsius' => 18.5,
            'humidity_percentage' => 62,
            'breakage_count' => 2,
            'vehicle_plate_no' => 'NBC-4521',
        ]);

        $inTransit2 = $create([
            'laying_date' => now()->subDays(1)->toDateString(),
            'laying_time_batch' => '15:00',
            'quantity_trays' => 48,
            'egg_grade' => 'LARGE',
            'shell_quality' => 'GRADE_B',
            'flock_id' => 'F-205',
            'coop_number' => 'B-2',
            'hen_age_weeks' => 40,
            'health_cert_no' => 'VC-2026-0112',
        ]);
        $pickup($inTransit2, [
            'temperature_celsius' => 19.0,
            'humidity_percentage' => 65,
            'breakage_count' => 1,
            'vehicle_plate_no' => 'NBC-4521',
        ]);

        // --- ON SHELF (fresh) ---
        $onShelf = $create([
            'laying_date' => now()->subDays(5)->toDateString(),
            'laying_time_batch' => '07:30',
            'quantity_trays' => 50,
            'egg_grade' => 'LARGE',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-302',
            'coop_number' => 'C-3',
            'hen_age_weeks' => 28,
            'health_cert_no' => 'VC-2026-0089',
        ]);
        $pickup($onShelf, [
            'temperature_celsius' => 16.0,
            'humidity_percentage' => 58,
            'breakage_count' => 1,
            'vehicle_plate_no' => 'NBC-4521',
        ]);
        $receive($onShelf, [
            'temperature_celsius' => 6.5,
            'humidity_percentage' => 72,
            'breakage_count' => 0,
        ]);

        // --- ON SHELF (near expiry: 2 days left) ---
        $nearExpiry = $create([
            'laying_date' => now()->subDays(28)->toDateString(),
            'laying_time_batch' => '08:00',
            'quantity_trays' => 30,
            'egg_grade' => 'MEDIUM',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-301',
            'coop_number' => 'C-1',
            'hen_age_weeks' => 30,
            'health_cert_no' => 'VC-2026-0062',
        ]);
        $pickup($nearExpiry, [
            'temperature_celsius' => 17.5,
            'humidity_percentage' => 60,
            'breakage_count' => 3,
            'vehicle_plate_no' => 'NBC-4521',
        ]);
        $receive($nearExpiry, [
            'temperature_celsius' => 7.0,
            'humidity_percentage' => 70,
            'breakage_count' => 0,
        ]);

        // --- REJECTED at pickup ---
        $rejected = $create([
            'laying_date' => now()->subDays(3)->toDateString(),
            'laying_time_batch' => '10:00',
            'quantity_trays' => 20,
            'egg_grade' => 'SMALL',
            'shell_quality' => 'GRADE_B',
            'flock_id' => 'F-410',
            'coop_number' => 'E-5',
            'hen_age_weeks' => 52,
            'health_cert_no' => 'VC-2026-0075',
        ]);
        $reject($rejected, 'Temperature out of safe range - measured 27C during pickup.', [
            'temperature_celsius' => 27.0,
            'humidity_percentage' => 55,
            'breakage_count' => 12,
            'vehicle_plate_no' => 'NBC-4521',
        ]);

        // --- RECALLED (was in transit when the recall was issued) ---
        $recalled = $create([
            'laying_date' => now()->subDays(4)->toDateString(),
            'laying_time_batch' => '06:00',
            'quantity_trays' => 55,
            'egg_grade' => 'JUMBO',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-450',
            'coop_number' => 'G-9',
            'hen_age_weeks' => 60,
            'health_cert_no' => 'VC-2026-0044',
        ]);
        $pickup($recalled, [
            'temperature_celsius' => 18.0,
            'humidity_percentage' => 63,
            'breakage_count' => 0,
            'vehicle_plate_no' => 'NBC-4521',
        ]);
        $recall($recalled, 'Suspected Salmonella contamination in flock F-450 - DO NOT CONSUME.');

        // --- TAMPERED: minted normally, then egg_grade directly altered in DB ---
        $tampered = $create([
            'laying_date' => now()->subDays(12)->toDateString(),
            'laying_time_batch' => '07:15',
            'quantity_trays' => 35,
            'egg_grade' => 'SMALL',
            'shell_quality' => 'GRADE_A',
            'flock_id' => 'F-118',
            'coop_number' => 'D-2',
            'hen_age_weeks' => 22,
            'health_cert_no' => 'VC-2026-0055',
        ]);
        $pickup($tampered, [
            'temperature_celsius' => 16.5,
            'humidity_percentage' => 59,
            'breakage_count' => 0,
            'vehicle_plate_no' => 'NBC-4521',
        ]);
        $receive($tampered, [
            'temperature_celsius' => 6.0,
            'humidity_percentage' => 74,
            'breakage_count' => 0,
        ]);

        // Simulate an unauthorized direct DB modification AFTER minting:
        // the live hash no longer matches the ledger anchor -> TAMPERED.
        EggBatch::where('id', $tampered->id)->update(['egg_grade' => 'LARGE']);
    }
}
