// Kita jalankan script ketika document sudah ready
$(document).ready(function() {
    
    // Fungsi untuk load data
    function loadData() {
        $('#data-unit').html('<tr><td colspan="3" class="text-center">Memuat data...</td></tr>');
        
        $.ajax({
            url: 'service.php',
            type: 'POST',
            data: {
                Module: 'UnitLayanan',
                option: 'PUBLIC',
                action: 'list'
            },
            dataType: 'json',
            success: function(res) {
                let html = '';
                if(res && res.data && res.data.length > 0) {
                    $.each(res.data, function(index, row) {
                        html += `
                            <tr>
                                <td>${index + 1}</td>
                                <td>${row.unit_layanan}</td>
                                <td>${row.deskripsi}</td>
                                <td class="text-center">
                                    <button class="btn btn-sm btn-warning btn-edit" data-id="${row.id_unit_layanan}" data-nama="${row.unit_layanan}" data-deskripsi="${row.deskripsi}">Edit</button>
                                    <button class="btn btn-sm btn-danger btn-delete" data-id="${row.id_unit_layanan}">Hapus</button>
                                </td>
                            </tr>
                        `;
                    });
                } else {
                    html = '<tr><td colspan="4" class="text-center">Tidak ada data unit layanan.</td></tr>';
                }
                $('#data-unit').html(html);
            },
            error: function(err) {
                console.error(err);
                $('#data-unit').html('<tr><td colspan="4" class="text-center text-danger">Gagal mengambil data.</td></tr>');
            }
        });
    }

    // Load data pertama kali
    loadData();

    // Submit form tambah
    $('#form-tambah').on('submit', function(e) {
        e.preventDefault();
        
        // Ambil data form sekaligus inject parameter tambahan untuk request ke service.php
        let formData = $(this).serialize() + '&Module=UnitLayanan&option=PUBLIC&action=add';
        
        $('#btnSimpan').text('Menyimpan...').prop('disabled', true);

        $.ajax({
            url: 'service.php',
            type: 'POST',
            data: formData,
            success: function(res) {
                // Reset form & tutup modal
                $('#form-tambah')[0].reset();
                $('#modalTambah').modal('hide');
                
                // Refresh data tabel
                loadData();
            },
            error: function(err) {
                console.error(err);
                alert("Gagal menyimpan data.");
            },
            complete: function() {
                $('#btnSimpan').text('Simpan Data').prop('disabled', false);
            }
        });
    });

    // Saat tombol Edit diklik
    $(document).on('click', '.btn-edit', function() {
        let id = $(this).data('id');
        let nama = $(this).data('nama');
        let deskripsi = $(this).data('deskripsi');
        
        // Isi form modal edit
        $('#edit_id').val(id);
        $('#edit_unit_layanan').val(nama);
        $('#edit_deskripsi').val(deskripsi);
        
        // Tampilkan modal edit
        $('#modalEdit').modal('show');
    });

    // Saat form edit disubmit
    $('#form-edit').on('submit', function(e) {
        e.preventDefault();
        let formData = $(this).serialize() + '&Module=UnitLayanan&option=PUBLIC&action=update';
        
        $('#btnUpdate').text('Menyimpan...').prop('disabled', true);
        $.ajax({
            url: 'service.php',
            type: 'POST',
            data: formData,
            success: function(res) {
                $('#modalEdit').modal('hide');
                loadData();
            },
            error: function(err) {
                console.error(err);
                alert("Gagal mengupdate data.");
            },
            complete: function() {
                $('#btnUpdate').text('Update Data').prop('disabled', false);
            }
        });
    });

    // Saat tombol Hapus diklik
    $(document).on('click', '.btn-delete', function() {
        let id = $(this).data('id');
        if(confirm("Apakah Anda yakin ingin menghapus data unit layanan ini?")) {
            $.ajax({
                url: 'service.php',
                type: 'POST',
                data: {
                    Module: 'UnitLayanan',
                    option: 'PUBLIC',
                    action: 'delete',
                    'data[id_unit_layanan]': id
                },
                success: function(res) {
                    loadData();
                },
                error: function(err) {
                    console.error(err);
                    alert("Gagal menghapus data.");
                }
            });
        }
    });

});
