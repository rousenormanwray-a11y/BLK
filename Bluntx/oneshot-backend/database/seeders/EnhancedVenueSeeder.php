<?php

namespace Database\Seeders;

use App\Models\Venue;
use Illuminate\Database\Seeder;

class EnhancedVenueSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $venues = [
            [
                'name' => 'Pool Palace Lagos',
                'description' => 'Luxury pool hall with professional-grade equipment',
                'address' => '294 Herbert Macaulay Way, Yaba, Lagos',
                'city' => 'Lagos',
                'state' => 'Lagos',
                'country' => 'Nigeria',
                'latitude' => 6.5244,
                'longitude' => 3.3792,
                'phone' => '+2348030000001',
                'email' => 'info@poolpalacelagos.com',
                'total_tables' => 24,
                'hourly_rate' => 2500,
                'currency' => 'NGN',
                'status' => 'active',
                'is_verified' => true,
                'operating_hours' => json_encode([
                    'monday' => ['08:00', '23:00'],
                    'tuesday' => ['08:00', '23:00'],
                    'wednesday' => ['08:00', '23:00'],
                    'thursday' => ['08:00', '23:00'],
                    'friday' => ['08:00', '02:00'],
                    'saturday' => ['10:00', '02:00'],
                    'sunday' => ['12:00', '22:00']
                ]),
                'amenities' => json_encode([
                    'parking', 'wifi', 'bar', 'restaurant', 'vip_room'
                ])
            ],
            [
                'name' => 'Diamond Cue Abuja',
                'description' => 'Elite billiards club in the heart of Abuja',
                'address' => 'Plot 123 Wuse II, Abuja',
                'city' => 'Abuja',
                'state' => 'FCT',
                'country' => 'Nigeria',
                'latitude' => 9.0765,
                'longitude' => 7.3986,
                'phone' => '+2348030000002',
                'email' => 'contact@diamondcueabuja.com',
                'total_tables' => 18,
                'hourly_rate' => 3000,
                'currency' => 'NGN',
                'status' => 'active',
                'is_verified' => true,
                'operating_hours' => json_encode([
                    'monday' => ['09:00', '22:00'],
                    'tuesday' => ['09:00', '22:00'],
                    'wednesday' => ['09:00', '22:00'],
                    'thursday' => ['09:00', '22:00'],
                    'friday' => ['09:00', '01:00'],
                    'saturday' => ['11:00', '01:00'],
                    'sunday' => ['13:00', '21:00']
                ]),
                'amenities' => json_encode([
                    'valet_parking', 'wifi', 'lounge', 'bar', 'vip_lounge'
                ])
            ],
            [
                'name' => 'Rack & Cue Port Harcourt',
                'description' => 'Popular pool hall in Port Harcourt',
                'address' => '45 Stadium Road, Port Harcourt',
                'city' => 'Port Harcourt',
                'state' => 'Rivers',
                'country' => 'Nigeria',
                'latitude' => 4.8156,
                'longitude' => 7.0498,
                'phone' => '+2348030000003',
                'email' => 'hello@rackandcue.com',
                'total_tables' => 12,
                'hourly_rate' => 1500,
                'currency' => 'NGN',
                'status' => 'active',
                'is_verified' => true,
                'operating_hours' => json_encode([
                    'monday' => ['10:00', '22:00'],
                    'tuesday' => ['10:00', '22:00'],
                    'wednesday' => ['10:00', '22:00'],
                    'thursday' => ['10:00', '22:00'],
                    'friday' => ['10:00', '24:00'],
                    'saturday' => ['12:00', '24:00'],
                    'sunday' => ['14:00', '20:00']
                ]),
                'amenities' => json_encode([
                    'parking', 'wifi', 'bar', 'snacks'
                ])
            ]
        ];

        foreach ($venues as $venueData) {
            Venue::create($venueData);
        }

        $this->command->info('Created ' . count($venues) . ' venues successfully!');
    }
}


