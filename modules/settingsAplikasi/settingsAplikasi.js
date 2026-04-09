// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
    var $formSetting = MyApp.$me('.settings-form');
    var $provider = $formSetting.find('[name=captcha_provider]');
    var $enabled = $formSetting.find('[name=captcha_enabled]');
    var $site = $formSetting.find('[name=captcha_site_key]');
    var $secret = $formSetting.find('[name=captcha_secret_key]');
    var $status = MyApp.$me('.settings-status');

    function toggleProviderFields() {
        var isRecaptcha = $provider.val() === 'recaptcha';
        $site.prop('disabled', !isRecaptcha);
        $secret.prop('disabled', !isRecaptcha);
        
        // Kosongkan field jika pilih Math
        if (!isRecaptcha) {
            $site.val('');
            $secret.val('');
        }
    }

    function loadSettingsCaptcha() {
        MyApp.ajax({ option: 'settings', action: 'get' }).done(function(resp) {
            if (resp && resp.success) {
                var data = resp.result || {};
                $provider.val(data.captcha_provider || 'math');
                $enabled.prop('checked', data.captcha_enabled === '1' || data.captcha_enabled === 1);
                
                // Kosongkan field site_key dan secret_key untuk keamanan
                $site.val('');
                $secret.val('');
                
                toggleProviderFields();
            }
        });
    }

    MyApp.$me('.btn-save-settings').on('click', function(e) {
        e.preventDefault();
        
        // Ambil nilai dari field
        var siteKeyVal = ($site.val() || '').trim();
        var secretKeyVal = ($secret.val() || '').trim();
        var providerVal = $provider.val();
        
        // Jika provider == 'math', kosongkan site_key dan secret_key
        // Jika provider == 'recaptcha' dan field kosong, pertahankan nilai existing
        var finalSiteKey = siteKeyVal;
        var finalSecretKey = secretKeyVal;
        
        if (providerVal === 'math') {
            // Math captcha tidak butuh site/secret key, kosongkan
            finalSiteKey = '';
            finalSecretKey = '';
        } else if (providerVal === 'recaptcha') {
            // reCAPTCHA: jika field kosong, pertahankan nilai lama
            if (siteKeyVal === '') finalSiteKey = '__KEEP_EXISTING__';
            if (secretKeyVal === '') finalSecretKey = '__KEEP_EXISTING__';
        }
        
        var payload = {
            option: 'settings',
            action: 'save',
            captcha_provider: providerVal,
            captcha_enabled: $enabled.is(':checked') ? 1 : 0,
            captcha_site_key: finalSiteKey,
            captcha_secret_key: finalSecretKey
        };
        
        MyApp.ajax(payload).done(function(resp) {
            if (resp && resp.success) {
                // Kosongkan field dan reload settings
                $site.val('');
                $secret.val('');
                loadSettingsCaptcha();
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil!',
                        text: 'Pengaturan captcha berhasil tersimpan',
                        confirmButtonText: 'Oke',
                        confirmButtonColor: '#28a745',
                        timer: 3000
                    });
                } else {
                    alert('Pengaturan captcha berhasil tersimpan');
                }
            } else if (resp && resp.msg) {
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        icon: 'error',
                        title: 'Gagal!',
                        text: resp.msg,
                        confirmButtonColor: '#d33'
                    });
                } else {
                    alert('Gagal: ' + resp.msg);
                }
            }
        });
    });

    $provider.on('change', toggleProviderFields);

    MyApp.$me.nomor = 0;
    MyApp.$me.index = 0;
    MyApp.$me.dataRow = [];
    MyApp.$me.draw = 0;
    MyApp.$me.aksi = 'add';
    var idForm = $('#form_input');
    MyApp.$me.selectorTable = $('#datatable_fixed_column').DataTable({
        serverSide: true,
        processing: true,
        destroy: true,
        lengthMenu: [
            [10, 25, 50, -1],
            [10, 25, 50, "All"]
        ],
        pageLength: 20,
        bInfo: false,
        paging: false,
        buttons: [  
            'copy', 
            'excel', 
            {
                extend: 'pdfHtml5',
                text: 'PDF',
                action: function (e, dt, button, config) {
                    export_pdf();
                }
            },
            {
                extend: 'print',
                text: 'Print',
                action: function (e, dt, button, config) {
                    print_hal();
                }
            }
        ],
        ajax: {
            url: "service.php",
            method: "POST",
            data: function(d) {
                d.Module = MyApp.curMod;
                d.option = "PUBLIC";
                d.action = "list";
                MyApp.$me.draw++;
                d.draw = MyApp.$me.draw;

                var formData = $('#formCari').serializeArray();
                $.each(formData, function(i, field){
                    d[field.name] = field.value;
                });
                return d;
            }
        },
        "columns": [{
                "data": null,
                "render": function(data, type, row, meta) {
                    return meta.row + meta.settings._iDisplayStart + 1;
                },
                width: 5
            },
            
                {"data": function(val, item, index) {
                        MyApp.$me.dataRow[MyApp.$me.index] = val;
                        btn = "<a style='padding: 2px;' href='#' class='btUpdate' data-index='" + MyApp.$me.index + "'" +
                            " title='Ubah data'><i class='fa fa-pencil-square fa-2x'></i></a>";
                        MyApp.$me.index++;
                        return btn;
                    },
                    width: '6%'
                },
            {"data": "nama_setting"},{"data": "nilai_setting"},{"data": "Tanggal_Input"},{"data": "Tanggal_Updata"},
        ],
        dom: 'Bfrtip',
        rowCallback: function(row, data, index) {
            $('td:eq(0)', row).html(index + 1);
            return row;
        },

        initComplete: function() {
            cariField = $('input[type=search]');
            cariField.addClass('form-control');
            cariField.attr("placeholder", "Cari Data");

            $('.dataTables_filter label').contents().filter(function() {
                return this.nodeType == 3
            }).each(function() {
                this.textContent = this.textContent.replace('Search:', '');
            });

            button = '<button data-aksi="refresh" style="margin: 5px 5px 0 0" class="btn btn-danger btTop">' +
                '<i class="fa fa-refresh"></i> <span> Refresh</span>' +
                '</button>';
            $('#datatable_fixed_column_filter').append(button);
            $('.btTop').click(function() {
                aksi = $(this).data('aksi');
                if (aksi === 'add') {
                    // tambah data dinonaktifkan
                } else if (aksi === 'refresh') {
                    MyApp.$me.selectorTable.ajax.reload();
                } else if (aksi === 'pdf') {
                    export_pdf();
                } else if (aksi === 'print') {
                    print_hal();
                } else if (aksi === 'excel') {
                    export_excel();
                }
            });
            selectortable = $('table');
            /*update data*/
            selectortable.on('click', '.btUpdate', function() {
                $('#form_input')[0].reset();
                MyApp.$me.aksi = 'update';
                $('#myModal').modal('show');
                validator.resetForm();
                index = $(this).data('index');
                dataRow = MyApp.$me.dataRow[index];
                
                // Konversi datetime ke date untuk input type="date"
                if (dataRow.Tanggal_Input && dataRow.Tanggal_Input.length > 10) { dataRow.Tanggal_Input = dataRow.Tanggal_Input.substring(0, 10); }
                if (dataRow.Tanggal_Updata && dataRow.Tanggal_Updata.length > 10) { dataRow.Tanggal_Updata = dataRow.Tanggal_Updata.substring(0, 10); }
                
                
                MyApp.setFormValues(idForm, dataRow);
            });

            /*Hapus data*/
            // hapus data dinonaktifkan

        }
    });

    $('#formCari').on('submit', function(e) {
        e.preventDefault();
        MyApp.$me.selectorTable.ajax.reload();
    });

    $('#form_input').submit(function(e) {
        e.preventDefault();
    });

    /*export excel*/
    var export_excel = function() {
        MyApp.showLoading('Export excel');
        var param = {
            option: 'PUBLIC',
            action: 'excel',
            export_type: 'stream'
        };
        MyApp.ajax(param).done(function(resp) {
            if (resp.success) {
                window.location = MyApp.rootPath() + resp.filename;
                MyApp.hideLoading();
            }

        });
    };

    /*export pdf*/
    var export_pdf = function() {
        var params = {
            option: 'PUBLIC',
            action: 'pdf'
        };
        
        // Buat form untuk submit dan download PDF
        var form = $('<form>', {
            method: 'POST',
            action: 'service.php',
            target: '_blank'
        });
        
        form.append($('<input>', { type: 'hidden', name: 'Module', value: MyApp.curMod }));
        form.append($('<input>', { type: 'hidden', name: 'option', value: 'PUBLIC' }));
        form.append($('<input>', { type: 'hidden', name: 'action', value: 'pdf' }));
        
        form.appendTo('body').submit().remove();
    };

    var print_hal = function() {
        var params = {
            option: 'PUBLIC',
            action: 'listPrint'
        }
        MyApp.ajax(params).done(function(resp) {
            console.log(resp);
            if (resp.success) {
                MyApp.loadModuleFile('template/tpl_pdf.html', function(tpl) {
                    var dataRow = {};
                    data2 = [];
                    for (i = 0; i < resp.result.length; i++) {
                        data2[i]={};data2[i].nama_setting = nama=resp.result[i].nama_setting;data2[i].nilai_setting = nama=resp.result[i].nilai_setting;data2[i].Tanggal_Input = nama=resp.result[i].Tanggal_Input;data2[i].Tanggal_Updata = nama=resp.result[i].Tanggal_Updata;
                        data2[i].no = i + 1;
                    }

                    // Generate tanggal cetak Jakarta GMT+7
                    var now = new Date();
                    var jakartaTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
                    var dd = jakartaTime.getDate().toString().padStart(2, '0');
                    var mm = (jakartaTime.getMonth() + 1).toString().padStart(2, '0');
                    var yyyy = jakartaTime.getFullYear();
                    var hh = jakartaTime.getHours().toString().padStart(2, '0');
                    var min = jakartaTime.getMinutes().toString().padStart(2, '0');
                    var ss = jakartaTime.getSeconds().toString().padStart(2, '0');
                    var tanggalCetak = dd + '-' + mm + '-' + yyyy + ' ' + hh + ':' + min + ':' + ss;

                    dataRow.value = data2;
                    dataRow.judul = "settings Aplikasi";
                    dataRow.tanggal = tanggalCetak;
                    
                    var rendered = Mustache.render(tpl, dataRow);
                    // Buka di tab baru dan auto trigger print dialog
                    var win = window.open("", "_blank");
                    win.document.write(rendered);
                    win.document.close();
                    // Auto trigger print dialog setelah halaman selesai load
                    setTimeout(function() {
                        win.focus();
                        win.print();
                    }, 250);
                }).done(function() {

                });
            }
        });
    };

    /*simpan form*/
    var simpanData = function() {
        idForm = $('#form_input');
        dataForm = MyApp.getFormValues(idForm);
        params = {
            option: 'PUBLIC',
            action: MyApp.$me.aksi,
            data: dataForm
        };
        MyApp.ajax(params).done(function(resp) {
            if (resp.success == true) {
                $('#myModal').modal('hide');
                alert(resp.msg);
                MyApp.$me.selectorTable.ajax.reload();
            } else {
                alert(resp.msg);
            }
        })
    }

    var validator = $("#form_input").validate({
        // Specify validation rules
        rules: {
            nama_setting: 'required',
            nilai_setting: 'required'
        },
        // Specify validation error messages
        messages: {
            nama_setting: 'Silahkan Isi Data Nama Setting',
            nilai_setting: 'Silahkan Isi Data Nilai Setting'
        },
        // Make sure the form is submitted to the destination defined
        // in the "action" attribute of the form when valid
        submitHandler: function(form) {
            // form.submit();
            simpanData();
        }
    });

    // hapus data dinonaktifkan
    // simulasi loading... hide setelah 500ms
    $('.modal-backdrop').addClass('hide');
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);

    // Load awal captcha settings
    loadSettingsCaptcha();
})();

//# sourceURL=settingsAplikasi.js