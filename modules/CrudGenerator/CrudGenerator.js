// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
    MyApp.loadModuleCss();

    /*load data module*/
    var param = {
        option: 'PUBLIC',
        action: 'getModul'
    };
    domModule = $('.cbModul');
    MyApp.ajax(param).done(function(resp) {
        domModule.html('<option value="">- Pilih Modul -</option>');
        $.each(resp.result, function(index, val) {
            domModule.append('<option value="' + val.module_id + '">' + val.module_id + ' -> ' + val.module + '</option>');
        });
        domModule.select2().select2('val', '');
    });

    /*load tabel list di database*/
    var param2 = {
        option: 'PUBLIC',
        action: 'getTable'
    };
    domcbDatabase = $('.cbDatabase');
    MyApp.ajax(param2).done(function(resp) {
        console.log(resp)
        domcbDatabase.html('<option value="">- Pilih tabel database -</option>');
        $.each(resp.result, function(index, val) {
            domcbDatabase.append('<option value="' + val.TABLE_NAME + '">' + val.TABLE_NAME + '</option>');
        });
        domcbDatabase.select2().select2('val', '');
    });

    /*even saat di klik tombol generate*/
    $('.btGenerate').on('click', function(e) {
        e.preventDefault();
        
        // Ambil nilai
        var modulVal = domModule.val();
        var tabelVal = domcbDatabase.val();

        // VALIDASI: Cek apakah modul atau tabel masih kosong
        if (!modulVal || !tabelVal) {
            var pesanError = 'Anda harus memilih Modul dan Database terlebih dahulu!';
            
            // Cek jika SweetAlert (Swal) tersedia
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'warning',
                    title: 'Perhatian',
                    text: pesanError,
                    confirmButtonText: 'Oke',
                    confirmButtonColor: '#3085d6'
                });
            } else {
                alert(pesanError);
            }
            return false;
        }

        // CEK APAKAH MODUL SUDAH ADA
        var checkParam = {
            option: 'PUBLIC',
            action: 'checkModuleExists',
            data: {
                modul: modulVal
            }
        };

        MyApp.ajax(checkParam).done(function(checkResp) {
            if (checkResp.exists) {
                // Modul sudah ada, tampilkan konfirmasi
                var confirmMessage = 'Folder modul "' + checkResp.moduleName + '" sudah ada!\n\n' +
                                   'Jika Anda lanjutkan, folder lama akan di-backup terlebih dahulu ke:\n' +
                                   'modules/_backup_crud_generator/\n\n' +
                                   'Apakah Anda yakin ingin melanjutkan?';

                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Modul Sudah Ada!',
                        html: 'Folder modul <strong>"' + checkResp.moduleName + '"</strong> sudah ada!<br><br>' +
                              'Jika Anda lanjutkan, folder lama akan di-backup terlebih dahulu ke:<br>' +
                              '<code>modules/_backup_crud_generator/</code><br><br>' +
                              'Apakah Anda yakin ingin melanjutkan?',
                        showCancelButton: true,
                        confirmButtonText: 'Ya, Backup & Generate Ulang',
                        cancelButtonText: 'Batal',
                        confirmButtonColor: '#d33',
                        cancelButtonColor: '#3085d6',
                        reverseButtons: true
                    }).then(function(result) {
                        if (result.isConfirmed) {
                            // User konfirmasi, lanjutkan dengan backup
                            generateWithBackup(modulVal, tabelVal, true);
                        }
                    });
                } else {
                    // Fallback konfirmasi standar
                    if (confirm(confirmMessage)) {
                        generateWithBackup(modulVal, tabelVal, true);
                    }
                }
            } else {
                // Modul belum ada, generate langsung tanpa backup
                generateWithBackup(modulVal, tabelVal, false);
            }
        });
    });

    // Fungsi untuk generate dengan/tanpa backup
    function generateWithBackup(modulVal, tabelVal, needBackup) {
        var data = {
            modul: modulVal,
            tabel: tabelVal,
            backup: needBackup
        };
        
        var param = {
            option: 'PUBLIC',
            action: 'generate',
            data: data
        };

        // Tampilkan loading
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Sedang memproses...',
                html: needBackup ? 'Backup folder lama & generate modul baru...' : 'Generate modul...',
                allowOutsideClick: false,
                didOpen: function() {
                    Swal.showLoading();
                }
            });
        }

        MyApp.ajax(param).done(function(resp) {
            var successMessage = 'Modul berhasil di-generate!';
            var backupInfo = '';
            
            if (resp.backup && resp.backup.success) {
                backupInfo = '<br><br>📁 Backup folder lama tersimpan di:<br>' +
                           '<code>' + resp.backup.backupPath + '</code>';
                successMessage += backupInfo;
            }

            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    html: successMessage,
                    confirmButtonText: 'Oke',
                    confirmButtonColor: '#28a745'
                }).then(function() {
                    location.reload();
                });
            } else {
                alert('Modul berhasil di-generate!' + (backupInfo ? '\n\nBackup tersimpan.' : ''));
                location.reload();
            }
        }).fail(function(err) {
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal!',
                    text: 'Terjadi kesalahan saat generate modul.',
                    confirmButtonColor: '#d33'
                });
            } else {
                alert('Gagal generate modul!');
            }
        });
    }

    $('.modal-backdrop').hide();
    // simulasi loading... hide setelah 500ms
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);
})();