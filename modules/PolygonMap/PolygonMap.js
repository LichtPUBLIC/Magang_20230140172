(function() {
    MyApp.renderMainTpl();
    MyApp.$me.map = null;
    MyApp.$me.currentLayer = 'kecamatan';
    MyApp.$me.polygonLayers = [];
    MyApp.$me.kecamatanData = [];
    MyApp.$me.kalurahanData = [];
    
    // Koordinat Kabupaten Sleman, Yogyakarta
    const SLEMAN_CENTER = [-7.7156, 110.3545];
    const SLEMAN_ZOOM = 11;
    
    function initMap() {
        if (typeof L === 'undefined') {
            console.warn('Leaflet not loaded yet, retrying...');
            setTimeout(initMap, 200);
            return;
        }
        // Membuat peta yang terpusat di Sleman
        MyApp.$me.map = L.map('map').setView(SLEMAN_CENTER, SLEMAN_ZOOM);
        
        // Menambahkan layer peta dasar OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18,
            minZoom: 9
        }).addTo(MyApp.$me.map);
        
        // Menambahkan kontrol skala
        L.control.scale({
            position: 'bottomleft',
            imperial: false
        }).addTo(MyApp.$me.map);
        
        loadStatistics();
        loadKecamatanList();
        setTimeout(function() {
            loadKecamatanPolygons();
        }, 300);
    }
    
    //load statistik jumlah kecamatan dan kalurahan
    function loadStatistics() {
        $.ajax({
            url: "service.php",
            method: "POST",
            data: {
                Module: MyApp.curMod,
                option: "PUBLIC",
                action: "getStatistics"
            },
            dataType: "json",
            success: function(response) {
                if (response.success) {
                    $('#totalKecamatan').text(response.data.total_kecamatan);
                    $('#totalKalurahan').text(response.data.total_kalurahan);
                }
            },
            error: function(xhr, status, error) {
                console.error('Error loading statistics:', error);
            }
        });
    }
    
    //load daftar kecamatan dropdown
    function loadKecamatanList() {
        $.ajax({
            url: "service.php",
            method: "POST",
            data: {
                Module: MyApp.curMod,
                option: "PUBLIC",
                action: "getKecamatanList"
            },
            dataType: "json",
            success: function(response) {
                if (response.success) {
                    var select = $('#selectKecamatan');
                    select.empty();
                    select.append('<option value="">-- Semua Kecamatan --</option>');
                    
                    $.each(response.data, function(i, item) {
                        select.append(
                            $('<option></option>')
                                .val(item.id_kecamatan)
                                .text(item.id_kecamatan + ' - ' + item.nama_kecamatan)
                        );
                    });
                }
            },
            error: function(xhr, status, error) {
                console.error('Error loading kecamatan list:', error);
            }
        });
    }
    

    function clearPolygons() {
        MyApp.$me.polygonLayers.forEach(function(layer) {
            MyApp.$me.map.removeLayer(layer);
        });
        MyApp.$me.polygonLayers = [];
    }
    
    // Get polygon color - prioritaskan warna dari database
    function getPolygonColor(data, index, type) {
        // Jika ada warna di database, gunakan warna tersebut
        if (data && data.warna_polygon && data.warna_polygon.trim() !== '') {
            return data.warna_polygon;
        }
        
        // Jika tidak ada warna di database, return null (transparan, hanya border)
        return null;
    }
    
    // Get kabupaten name berdasarkan ID
    function getKabupatenName(id) {
        var kabupatenMap = {
            '04': 'Sleman',
            '3404': 'Sleman'
        };
        return kabupatenMap[id] || id;
    }
    
    // Buat konten popup
    function createPopupContent(data, type) {
        var content = '<div style="min-width: 200px;">';
        content += '<h5 style="margin: 0 0 10px 0; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 5px;">';
        
        if (type === 'kecamatan') {
            content += '<i class="fa fa-map-marker"></i> Kecamatan</h5>';
            content += '<table style="width: 100%; font-size: 13px;">';
            content += '<tr><td style="padding: 3px;"><strong>Nama:</strong></td><td style="padding: 3px;">' + data.nama_kecamatan + '</td></tr>';
            content += '<tr><td style="padding: 3px;"><strong>ID Kecamatan:</strong></td><td style="padding: 3px;">' + (data.id_kecamatan || '-') + '</td></tr>';
            if (data.kdcpum) {
                content += '<tr><td style="padding: 3px;"><strong>Kode Wilayah:</strong></td><td style="padding: 3px;">' + data.kdcpum + '</td></tr>';
            }
            if (data.luaswh) {
                content += '<tr><td style="padding: 3px;"><strong>Luas Wilayah:</strong></td><td style="padding: 3px;">' + parseFloat(data.luaswh).toFixed(2) + ' Ha</td></tr>';
            }
            content += '<tr><td style="padding: 3px;"><strong>Kabupaten:</strong></td><td style="padding: 3px;">' + getKabupatenName(data.id_kabupaten) + '</td></tr>';
            if (data.keterangan) {
                content += '<tr><td style="padding: 3px;" colspan="2"><strong>Keterangan:</strong><br/>' + data.keterangan + '</td></tr>';
            }
        } else {
            content += '<i class="fa fa-map-pin"></i> Kalurahan</h5>';
            content += '<table style="width: 100%; font-size: 13px;">';
            content += '<tr><td style="padding: 3px;"><strong>Nama:</strong></td><td style="padding: 3px;">' + data.nama_kalurahan + '</td></tr>';
             content += '<tr><td style="padding: 3px;"><strong>ID Kalurahan:</strong></td><td style="padding: 3px;">' + (data.id_kalurahan || '-') + '</td></tr>';
            if (data.kdepum) {
                content += '<tr><td style="padding: 3px;"><strong>Kode Kalurahan:</strong></td><td style="padding: 3px;">' + data.kdepum + '</td></tr>';
            }
            if (data.luaswh) {
                content += '<tr><td style="padding: 3px;"><strong>Luas Wilayah:</strong></td><td style="padding: 3px;">' + parseFloat(data.luaswh).toFixed(2) + ' Ha</td></tr>';
            }
            content += '<tr><td style="padding: 3px;"><strong>Kecamatan:</strong></td><td style="padding: 3px;">' + (data.nama_kecamatan || data.id_kecamatan) + '</td></tr>';
            if (data.kdcpum) {
                content += '<tr><td style="padding: 3px;"><strong>Kode Kecamatan:</strong></td><td style="padding: 3px;">' + data.kdcpum + '</td></tr>';
            }
            if (data.keterangan) {
                content += '<tr><td style="padding: 3px;" colspan="2"><strong>Keterangan:</strong><br/>' + data.keterangan + '</td></tr>';
            }
        }
        
        content += '</table></div>';
        return content;
    }
    
    //load dan tampilkan polygon kecamatan
    function loadKecamatanPolygons() {
        $.ajax({
            url: "service.php",
            method: "POST",
            data: {
                Module: MyApp.curMod,
                option: "PUBLIC",
                action: "getKecamatanPolygons"
            },
            dataType: "json",
            success: function(response) {
                if (response.success) {
                    MyApp.$me.kecamatanData = response.data;
                    console.log('Kecamatan data loaded:', response.data.length, 'items');
                    displayKecamatanPolygons();
                } else {
                    console.error('Response not successful:', response);
                    console.warn('Data polygon kecamatan kosong');
                }
            },
            error: function(xhr, status, error) {
                console.error('Error loading kecamatan polygons:', error);
                console.error('Response:', xhr.responseText);
                console.error('Gagal memuat data polygon kecamatan: ' + error);
            }
        });
    }
    
    // Tampilkan polygon Kecamatan di peta
    function displayKecamatanPolygons() {
        clearPolygons();
        
        var displayedCount = 0;
        
        MyApp.$me.kecamatanData.forEach(function(item, index) {
            if (item.coordinates && item.coordinates.length > 0) {
                try {
                    // Struktur PHP: coordinates[0] = array of rings (semua desa di kecamatan tersebut)
                    // Setiap ring = array of [lng, lat] pasangan koordinat
                    
                    var leafletCoords = [];
                    
                    // coordinates[0] semua rings untuk kecamatan ini
                    if (item.coordinates[0] && Array.isArray(item.coordinates[0])) {
                        item.coordinates[0].forEach(function(ring) {
                            // ring adalah array dari [lng, lat]
                            var convertedRing = ring.map(function(coord) {
                                // coord adalah [lng, lat], konversi ke [lat, lng] untuk Leaflet
                                return [coord[1], coord[0]];
                            });
                            leafletCoords.push(convertedRing);
                        });
                    }
                    
                    if (leafletCoords.length === 0) {
                        return;
                    }
                    
                    // Buat polygon dengan semua rings desa
                    var fillColor = getPolygonColor(item, index, 'kecamatan');
                    var polygon = L.polygon(leafletCoords, {
                        color: '#333',
                        weight: 2,
                        fillColor: fillColor || '#FFFFFF',
                        fillOpacity: fillColor ? 0.6 : 0
                    });
                    
                    polygon.bindPopup(createPopupContent(item, 'kecamatan'));
                    polygon.bindTooltip(item.nama_kecamatan, {
                        permanent: false,
                        direction: 'center',
                        className: 'polygon-label'
                    });
                    
                    polygon.on('mouseover', function(e) {
                        this.setStyle({
                            fillColor: '#FFC107',
                            fillOpacity: 0.7,
                            weight: 3
                        });
                    });
                    
                    polygon.on('mouseout', function(e) {
                        var fillColor = getPolygonColor(item, index, 'kecamatan');
                        this.setStyle({
                            fillColor: fillColor || '#FFFFFF',
                            fillOpacity: fillColor ? 0.5 : 0,
                            weight: 2
                        });
                    });
                    
                    // Tambahkan polygon ke map
                    polygon.addTo(MyApp.$me.map);
                    MyApp.$me.polygonLayers.push(polygon);
                    displayedCount++;
                } catch (error) {
                    console.error('Error creating polygon for ' + item.nama_kecamatan + ':', error);
                }
            } else {
                console.warn('No coordinates for kecamatan:', item.nama_kecamatan, '(ID: ' + item.id_kecamatan + ')');
            }
        });
        
        // Auto fit batas untuk menampilkan semua poligon
        if (displayedCount > 0 && MyApp.$me.polygonLayers.length > 0) {
            var group = L.featureGroup(MyApp.$me.polygonLayers);
            MyApp.$me.map.fitBounds(group.getBounds(), {
                padding: [20, 20]
            });
        }
        
        if (displayedCount === 0) {
            console.info('Tidak ada polygon yang bisa ditampilkan. Pastikan data koordinat tersedia di polygon.json');
        }
    }
    
    // Muat dan tampilkan polygon Kalurahan
    function loadKalurahanPolygons(id_kecamatan) {
        var data = {
            Module: MyApp.curMod,
            option: "PUBLIC",
            action: "getKalurahanPolygons"
        };
        
        if (id_kecamatan) {
            data.id_kecamatan = id_kecamatan;
        }
        
        $.ajax({
            url: "service.php",
            method: "POST",
            data: data,
            dataType: "json",
            success: function(response) {
                if (response.success) {
                    MyApp.$me.kalurahanData = response.data;
                    displayKalurahanPolygons();
                }
            },
            error: function(xhr, status, error) {
                console.error('Error loading kalurahan polygons:', error);
                console.error('Gagal memuat data polygon kalurahan');
            }
        });
    }
    
    // Tampilkan polygon Kalurahan di peta
    function displayKalurahanPolygons() {
        clearPolygons();
        
        var displayedCount = 0;
        
        MyApp.$me.kalurahanData.forEach(function(item, index) {
            if (item.coordinates && item.coordinates.length > 0) {
                try {
                    // Format GeoJSON MultiPolygon: [[[lng, lat], [lng, lat], ...]]]
                    // Leaflet membutuhkan: [[lat, lng], [lat, lng], ...]
                    
                    var leafletCoords = [];
                    
                    // Tangani MultiPolygon: coordinates[polygonIndex][ringIndex][coordIndex]
                    // Untuk data Sleman: coordinates[0][0] adalah ring utama dengan ~1000+ titik
                    item.coordinates.forEach(function(polygon) {
                        // polygon adalah array dari rings (pertama adalah batas luar, sisanya adalah lubang)
                        polygon.forEach(function(ring) {
                            // ring adalah array dari pasangan koordinat [lng, lat]
                            var convertedRing = ring.map(function(coord) {
                                // coord adalah [lng, lat], konversi ke [lat, lng] untuk Leaflet
                                return [coord[1], coord[0]];
                            });
                            leafletCoords.push(convertedRing);
                        });
                    });
                    
                    if (leafletCoords.length === 0) {
                        console.warn('Koordinat kosong setelah konversi untuk:', item.nama_kalurahan);
                        return;
                    }
                    
                    // Buat polygon
                    var fillColor = getPolygonColor(item, index, 'kalurahan');
                    var polygon = L.polygon(leafletCoords, {
                        color: '#333',
                        weight: 2,
                        fillColor: fillColor || '#FFFFFF',
                        fillOpacity: fillColor ? 0.5 : 0
                    });
                    
                    polygon.bindPopup(createPopupContent(item, 'kalurahan'));
                    polygon.bindTooltip(item.nama_kalurahan, {
                        permanent: false,
                        direction: 'center',
                        className: 'polygon-label'
                    });
                    
                    polygon.on('mouseover', function(e) {
                        this.setStyle({
                            fillColor: '#FFC107',
                            fillOpacity: 0.7,
                            weight: 3
                        });
                    });
                    
                    polygon.on('mouseout', function(e) {
                        var fillColor = getPolygonColor(item, index, 'kalurahan');
                        this.setStyle({
                            fillColor: fillColor || '#FFFFFF',
                            fillOpacity: fillColor ? 0.5 : 0,
                            weight: 2
                        });
                    });
                    
                    // Tambahkan polygon ke map
                    polygon.addTo(MyApp.$me.map);
                    MyApp.$me.polygonLayers.push(polygon);
                    displayedCount++;
                } catch (error) {
                    console.error('Error creating polygon for ' + item.nama_kalurahan + ':', error);
                }
            } else {
                console.warn('No coordinates for kalurahan:', item.nama_kalurahan, '(ID: ' + item.id_kalurahan + ')');
            }
        });
        
        console.log('Menampilkan ' + displayedCount + ' dari ' + MyApp.$me.kalurahanData.length + ' kalurahan polygons');
        
        // Auto fit batas untuk menampilkan semua poligon
        if (displayedCount > 0 && MyApp.$me.polygonLayers.length > 0) {
            var group = L.featureGroup(MyApp.$me.polygonLayers);
            MyApp.$me.map.fitBounds(group.getBounds(), {
                padding: [20, 20]
            });
        }
        
        if (displayedCount === 0) {
             console.info('Tidak ada polygon yang bisa ditampilkan. Pastikan data koordinat tersedia di polygon.json');
        }
    }

    // Tombol switch layer
    $(document).on('click', '.btn-layer', function() {
        $('.btn-layer').removeClass('active btn-primary').addClass('btn-default');
        $(this).removeClass('btn-default').addClass('active btn-primary');
        
        var layer = $(this).data('layer');
        MyApp.$me.currentLayer = layer;
        
        if (layer === 'kecamatan') {
            $('#filterKecamatan').hide();
            loadKecamatanPolygons();
        } else {
            $('#filterKecamatan').show();
            var selectedKecamatan = $('#selectKecamatan').val();
            loadKalurahanPolygons(selectedKecamatan);
        }
    });
    
    // Perubahan filter Kecamatan
    $(document).on('change', '#selectKecamatan', function() {
        var id_kecamatan = $(this).val();
        if (MyApp.$me.currentLayer === 'kalurahan') {
            loadKalurahanPolygons(id_kecamatan);
        }
    });
    
    // Refresh button
    $(document).on('click', '.btn-refresh', function(e) {
        e.preventDefault();
        
        MyApp.$me.map.setView(SLEMAN_CENTER, SLEMAN_ZOOM);
        
        if (MyApp.$me.currentLayer === 'kecamatan') {
            loadKecamatanPolygons();
        } else {
            var selectedKecamatan = $('#selectKecamatan').val();
            loadKalurahanPolygons(selectedKecamatan);
        }
        
        console.log('Peta berhasil di-refresh');
    });
    
    $(document).ready(function() {
        initMap();
    });
    
})();
