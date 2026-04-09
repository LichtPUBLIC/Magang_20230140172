<?php

class PolygonMap extends Database
{

    function __construct()
    {
        parent::__construct();
    }

    private function get_userId()
    {
        $user = new os;
        $userData = $user->getUserData();
        $userDataArr = json_decode($userData);
        $userId = $userDataArr->user_id;
        return $userId;
    }

    // Get Kecamatan Data
    public function PUBLIC_getKecamatanPolygons()
    {
        $sql = "SELECT 
                    k.id,
                    k.id_kecamatan,
                    k.nama_kecamatan,
                    k.id_kabupaten,
                    k.keterangan,
                    k.warna_polygon
                FROM reff_kecamatan k
                WHERE k.id_kabupaten = '04'
                ORDER BY k.nama_kecamatan ASC";
        
        $kecamatanData = $this->dbDataSelectAndReturnAll($sql, [], true);
        
        // Load polygon data dari GeoJSON file
        $polygonJsonPath = __DIR__ . '/polygon.json';
        $geojsonByKecamatan = [];
        
        if (file_exists($polygonJsonPath)) {
            $jsonContent = file_get_contents($polygonJsonPath);
            $geojson = json_decode($jsonContent, true);
            
            // Group all polygon rings berdasarkan wadmkc (kecamatan name)
            $geojsonMetaByKecamatan = []; // Store kdcpum dan luaswh
            if (isset($geojson['features']) && is_array($geojson['features'])) {
                foreach ($geojson['features'] as $feature) {
                    if (isset($feature['properties']['wadmkc']) && isset($feature['geometry']['coordinates'])) {
                        $kecamatanName = $feature['properties']['wadmkc'];
                        $coords = $feature['geometry']['coordinates'];
                        
                        if (!isset($geojsonByKecamatan[$kecamatanName])) {
                            $geojsonByKecamatan[$kecamatanName] = [];
                            $geojsonMetaByKecamatan[$kecamatanName] = [
                                'kdcpum' => isset($feature['properties']['kdcpum']) ? $feature['properties']['kdcpum'] : '',
                                'luaswh' => 0
                            ];
                        }
                        
                        // Akumulasi luas wilayah dari semua desa dalam kecamatan
                        if (isset($feature['properties']['luaswh'])) {
                            $geojsonMetaByKecamatan[$kecamatanName]['luaswh'] += floatval($feature['properties']['luaswh']);
                        }
                        
                        //  coordinates[0][0] = array [lng, lat] berdasarkan GeoJSON
                        if (isset($coords[0][0]) && is_array($coords[0][0])) {
                            $geojsonByKecamatan[$kecamatanName][] = $coords[0][0];
                        }
                    }
                }
            }
        }
        
        // Merge kecamatan data 
        $result = [];
        foreach ($kecamatanData as $kec) {
            // Convert object to array
            $kecArray = is_object($kec) ? json_decode(json_encode($kec), true) : $kec;
            
            $namaKecamatan = $kecArray['nama_kecamatan'];
            $normalizedDbName = strtolower(trim(str_replace(['Kecamatan ', 'Kapanewon '], '', $namaKecamatan)));
            
            $allRings = [];
            $matchFound = false;
            
            // Cari di nama kecamatan untuk exact match
            foreach ($geojsonByKecamatan as $geoName => $rings) {
                $normalizedGeoName = strtolower(trim($geoName));
                if ($normalizedGeoName === $normalizedDbName) {
                    $allRings = $rings;
                    $matchFound = true;
                    break;
                }
            }
            
            // Jika tidak ada match, cari di nama kecamatan
            if (!$matchFound) {
                foreach ($geojsonByKecamatan as $geoName => $rings) {
                    $normalizedGeoName = strtolower(trim($geoName));
                    if (stripos($normalizedGeoName, $normalizedDbName) !== false || 
                        stripos($normalizedDbName, $normalizedGeoName) !== false) {
                        $allRings = $rings;
                        break;
                    }
                }
            }
            
            // [[[ring1], [ring2], [ring3], ...]]
            $coordinates = [];
            if (!empty($allRings)) {
                $coordinates = [$allRings];
            }
            
            // Ambil metadata dari GeoJSON
            $kdcpum = '';
            $luaswh = 0;
            foreach ($geojsonMetaByKecamatan as $geoName => $meta) {
                $normalizedGeoName = strtolower(trim($geoName));
                if ($normalizedGeoName === $normalizedDbName || 
                    stripos($normalizedGeoName, $normalizedDbName) !== false || 
                    stripos($normalizedDbName, $normalizedGeoName) !== false) {
                    $kdcpum = $meta['kdcpum'];
                    $luaswh = $meta['luaswh'];
                    break;
                }
            }
            
            $item = [
                'id' => $kecArray['id'],
                'id_kecamatan' => $kecArray['id_kecamatan'],
                'nama_kecamatan' => $kecArray['nama_kecamatan'],
                'id_kabupaten' => $kecArray['id_kabupaten'],
                'keterangan' => isset($kecArray['keterangan']) ? $kecArray['keterangan'] : '',
                'warna_polygon' => isset($kecArray['warna_polygon']) ? $kecArray['warna_polygon'] : null,
                'coordinates' => $coordinates,
                'ring_count' => count($allRings),
                'kdcpum' => $kdcpum,
                'luaswh' => $luaswh
            ];
            $result[] = $item;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $result
        ]);
    }

    // get data kalurahan
    public function PUBLIC_getKalurahanPolygons()
    {
        $params = isset($_POST) ? $_POST : [];
        $id_kecamatan = isset($params['id_kecamatan']) ? $params['id_kecamatan'] : '';
        
        $sql = "SELECT 
                    k.id,
                    k.id_kalurahan,
                    k.id_kecamatan,
                    k.nama_kalurahan,
                    k.id_kabupaten,
                    k.keterangan,
                    k.warna_polygon,
                    kec.nama_kecamatan
                FROM reff_kalurahan k
                LEFT JOIN reff_kecamatan kec ON k.id_kecamatan = kec.id_kecamatan AND k.id_kabupaten = kec.id_kabupaten
            WHERE 1=1";

        $sql .= " AND k.id_kabupaten = '04'";
        
        if ($id_kecamatan != '') {
            $sql .= " AND k.id_kecamatan = '$id_kecamatan'";
        }
        
        $sql .= " ORDER BY k.nama_kalurahan ASC";
        
        $kalurahanData = $this->dbDataSelectAndReturnAll($sql, [], true);
        
        // Load polygon data dari GeoJSON file
        $polygonJsonPath = __DIR__ . '/polygon.json';
        $geojsonData = [];
        
        if (file_exists($polygonJsonPath)) {
            $jsonContent = file_get_contents($polygonJsonPath);
            $geojson = json_decode($jsonContent, true);
            
            // parsing semua fitur dalam GeoJSON
            $geojsonMeta = []; // Store kdepum dan luaswh
            if (isset($geojson['features']) && is_array($geojson['features'])) {
                foreach ($geojson['features'] as $feature) {
                    if (isset($feature['properties']) && isset($feature['geometry']['coordinates'])) {
                        // Gunakan wadmkd untuk pencocokan Kalurahan/Desa
                        $name = '';
                        if (isset($feature['properties']['wadmkd'])) {
                            $name = $feature['properties']['wadmkd']; 
                        } elseif (isset($feature['properties']['namobj'])) {
                            $name = $feature['properties']['namobj'];
                        }
                        
                         if (!empty($name)) {
                            $coords = $feature['geometry']['coordinates'];
                            $geojsonData[$name] = $coords;
                            $geojsonMeta[$name]  = [
                                'kdepum' => isset($feature['properties']['kdepum']) ? $feature['properties']['kdepum'] : '',
                                'kdcpum' => isset($feature['properties']['kdcpum']) ? $feature['properties']['kdcpum'] : '',
                                'luaswh' => isset($feature['properties']['luaswh']) ? floatval($feature['properties']['luaswh']) : 0
                            ];
                        }
                    }
                }
            }
        }
        
        // Merge kalurahan data
        $result = [];
        foreach ($kalurahanData as $kal) {
            // Convert object to array 
            $kalArray = is_object($kal) ? json_decode(json_encode($kal), true) : $kal;
            
            $namaKalurahan = $kalArray['nama_kalurahan'];
            $normalizedDbName = strtolower(trim(str_replace(['Kelurahan ', 'Desa ', 'Kalurahan '], '', $namaKalurahan)));
            
            $coordinates = [];
            $matchFound = false;
            
            // Cari di nama kalurahan untuk exact match
            foreach ($geojsonData as $geoName => $geoCoords) {
                $normalizedGeoName = strtolower(trim($geoName));
                if ($normalizedGeoName === $normalizedDbName) {
                    $coordinates = $geoCoords;
                    $matchFound = true;
                    break;
                }
            }
            
            // jika belum ada match, lakukan pencocokan lebih lanjut
            if (!$matchFound) {
                foreach ($geojsonData as $geoName => $geoCoords) {
                    $normalizedGeoName = strtolower(trim($geoName));
                    if (stripos($normalizedGeoName, $normalizedDbName) !== false || 
                        stripos($normalizedDbName, $normalizedGeoName) !== false) {
                        $coordinates = $geoCoords;
                        break;
                    }
                }
            }
            
            // Ambil metadata dari GeoJSON
            $kdepum = '';
            $kdcpum = '';
            $luaswh = 0;
            foreach ($geojsonMeta as $geoName => $meta) {
                $normalizedGeoName = strtolower(trim($geoName));
                if ($normalizedGeoName === $normalizedDbName || 
                    stripos($normalizedGeoName, $normalizedDbName) !== false || 
                    stripos($normalizedDbName, $normalizedGeoName) !== false) {
                    $kdepum = $meta['kdepum'];
                    $kdcpum = $meta['kdcpum'];
                    $luaswh = $meta['luaswh'];
                    break;
                }
            }
            
            $item = [
                'id' => $kalArray['id'],
                'id_kalurahan' => $kalArray['id_kalurahan'],
                'id_kecamatan' => $kalArray['id_kecamatan'],
                'nama_kalurahan' => $kalArray['nama_kalurahan'],
                'nama_kecamatan' => isset($kalArray['nama_kecamatan']) ? $kalArray['nama_kecamatan'] : '',
                'id_kabupaten' => $kalArray['id_kabupaten'],
                'keterangan' => isset($kalArray['keterangan']) ? $kalArray['keterangan'] : '',
                'warna_polygon' => isset($kalArray['warna_polygon']) ? $kalArray['warna_polygon'] : null,
                'coordinates' => $coordinates,
                'kdepum' => $kdepum,
                'kdcpum' => $kdcpum,
                'luaswh' => $luaswh
            ];
            $result[] = $item;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $result
        ]);
    }

    // get daftar kecamatan dropdown

    public function PUBLIC_getKecamatanList()
    {
        $sql = "SELECT 
                    id,
                    id_kecamatan,
                    nama_kecamatan
                FROM reff_kecamatan
                WHERE id_kabupaten = '04'
                ORDER BY id_kecamatan ASC";
        
        $data = $this->dbDataSelectAndReturnAll($sql, [], true);
        
        echo json_encode([
            'success' => true,
            'data' => $data
        ]);
    }

    
    // statistik jumlah kecamatan dan kalurahan
    public function PUBLIC_getStatistics()
    {
        $sqlKec = "SELECT COUNT(*) as total FROM reff_kecamatan WHERE id_kabupaten = '04'";
        $sqlKal = "SELECT COUNT(*) as total FROM reff_kalurahan WHERE id_kabupaten = '04'";
        
        $totalKecamatan = $this->dbDataGetValue($sqlKec);
        $totalKalurahan = $this->dbDataGetValue($sqlKal);
        
        echo json_encode([
            'success' => true,
            'data' => [
                'total_kecamatan' => $totalKecamatan,
                'total_kalurahan' => $totalKalurahan
            ]
        ]);
    }
}
