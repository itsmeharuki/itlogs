<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

class AddressController extends Controller
{
    /**
     * PSGC data cache key.
     */
    private const CACHE_KEY = 'psgc_data';

    private const CACHE_TTL = 86400; // 24 hours

    /**
     * Return all regions.
     */
    public function regions(): JsonResponse
    {
        $data = $this->getPsgcData();

        $regions = collect($data['regions'])->map(fn ($r) => [
            'code' => $r['code'],
            'name' => $r['name'],
        ]);

        return response()->json($regions);
    }

    /**
     * Return provinces for a given region code.
     */
    public function provinces(string $regionCode): JsonResponse
    {
        $data = $this->getPsgcData();

        $region = collect($data['regions'])->firstWhere('code', $regionCode);

        if (! $region) {
            return response()->json(['error' => 'Region not found'], 404);
        }

        $provinces = collect($region['provinces'])->map(fn ($p) => [
            'code' => $p['code'],
            'name' => $p['name'],
        ]);

        return response()->json($provinces);
    }

    /**
     * Return cities/municipalities for a given province code within a region.
     */
    public function cities(string $regionCode, string $provinceCode): JsonResponse
    {
        $data = $this->getPsgcData();

        $region = collect($data['regions'])->firstWhere('code', $regionCode);

        if (! $region) {
            return response()->json(['error' => 'Region not found'], 404);
        }

        $province = collect($region['provinces'])->firstWhere('code', $provinceCode);

        if (! $province) {
            return response()->json(['error' => 'Province not found'], 404);
        }

        $cities = collect($province['cities'])->map(fn ($c) => [
            'code' => $c['code'],
            'name' => $c['name'],
        ]);

        return response()->json($cities);
    }

    /**
     * Load PSGC data from a cached copy or read from disk.
     *
     * @return array{regions: list<array{code: string, name: string, provinces: list<array{code: string, name: string, cities: list<array{code: string, name: string}>}>}>}
     */
    private function getPsgcData(): array
    {
        return Cache::remember(self::CACHE_KEY, self::CACHE_TTL, function () {
            $path = storage_path('app/psgc.json');

            if (! file_exists($path)) {
                abort(500, 'PSGC data file not found.');
            }

            $json = file_get_contents($path);

            if ($json === false) {
                abort(500, 'PSGC data file could not be read.');
            }

            return json_decode($json, true, 512, JSON_THROW_ON_ERROR);
        });
    }
}
