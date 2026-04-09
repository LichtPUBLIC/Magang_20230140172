// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
    MyApp.$me.nomor = 0;
    MyApp.$me.index = 0;
    MyApp.$me.dataRow = [];
    MyApp.$me.draw = 0;
    MyApp.$me.aksi = 'add';
    var idForm = $('#form_input');
    
    var isIdKecamatanValid = true;
    MyApp.$me.selectorTable = $('#datatable_fixed_column').DataTable({
        serverSide: true,
        processing: true,
        destroy: true,
        lengthMenu: [
            [10, 25, 50, -1],
            [10, 25, 50, "All"]
        ],
        pageLength: 20,
        bInfo: true,
        buttons: [
            'pageLength', 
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
            {
                "data": function(val, item, index) {
                    MyApp.$me.dataRow[MyApp.$me.index] = val;
                    btn = "<a style='padding: 2px;' href='#' class='btUpdate' data-index='" + MyApp.$me.index + "'" +
                        " title='Update data'><i class='fa fa-pencil-square fa-2x'></i></a>" +
                        "<a style='color:#e80531;padding: 2px;' href='#' data-index='" + MyApp.$me.index + "' title='Hapus Data' class='btHapus'>" +
                        "<i class='fa fa-trash-o fa-2x'></i></a>";
                    MyApp.$me.index++;
                    return btn;
                },
                width: '8%'
            },
            {"data": "id_kecamatan"},{"data": "nama_kecamatan"},{"data": "id_kabupaten"},{"data": "keterangan"},{"data": "tanggal_input"},{"data": "user_input"},{"data": "tanggal_update"},{"data": "user_update"},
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
                '</button>' +
                '<button data-aksi="add" style="margin: 5px 5px 0 0" class="btn btn-success btTop">' +
                '<i class="fa fa-plus"></i> <span> Tambah Data</span>' +
                '</button>';
            $('#datatable_fixed_column_filter').append(button);
            $('.btTop').click(function() {
                aksi = $(this).data('aksi');
                if (aksi === 'add') {
                    MyApp.$me.aksi = 'add';
                    $('#myModal').modal('show');
                    $('#form_input')[0].reset();
                    validator.resetForm();
                    // Reset validasi
                    isIdKecamatanValid = false;
                    $('#id-kecamatan-message').html('');
                    updateSaveButton();
                    $('#f_id_kecamatan').prop('readonly', false).css('background-color', '#ffffff');
                    $('#f_id_kabupaten').prop('readonly', false).css('background-color', '#ffffff');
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
                isIdKecamatanValid = true;
                $('#id-kecamatan-message').html('');
                updateSaveButton();
                index = $(this).data('index');
                dataRow = MyApp.$me.dataRow[index];
                
                MyApp.setFormValues(idForm, dataRow);
                
                // Set id_kecamatan dan id_kabupaten readonly saat edit
                $('#f_id_kecamatan').prop('readonly', true).css('background-color', '#f5f5f5');
                $('#f_id_kabupaten').prop('readonly', true).css('background-color', '#f5f5f5');
            });

            /*Hapus data*/
            selectortable.on('click', '.btHapus', function() {
                index = $(this).data('index');
                dataRow = MyApp.$me.dataRow[index];
                konfirmasi = confirm('Apakah anda yakin ingin menghapus data ' + dataRow.id_kecamatan + ' kecamatan ' + dataRow.nama_kecamatan + ' ?');
                if (konfirmasi) {
                    hapus(dataRow);
                }
            });

        }
    });

    $('#formCari').on('submit', function(e) {
        e.preventDefault();
        MyApp.$me.selectorTable.ajax.reload();
    });
    
    // Fungsi update status tombol simpan
    function updateSaveButton() {
        var $saveBtn = $('.btSimpan');
        var isEditMode = $('input[name="id"]').val() != '';
        
        if (isEditMode) {
            // Mode edit, enable tombol
            $saveBtn.prop('disabled', false)
                .removeClass('btn-default disabled')
                .addClass('btn-primary')
                .css({'cursor': 'pointer', 'opacity': '1'});
        } else {
            // Mode tambah baru, cek id_kecamatan
            if (!isIdKecamatanValid) {
                $saveBtn.prop('disabled', true)
                    .addClass('btn-default disabled')
                    .removeClass('btn-primary')
                    .css({'cursor': 'not-allowed', 'opacity': '0.6'});
            } else {
                $saveBtn.prop('disabled', false)
                    .removeClass('btn-default disabled')
                    .addClass('btn-primary')
                    .css({'cursor': 'pointer', 'opacity': '1'});
            }
        }
    }
    
    // Check id_kecamatan apakah sudah digunakan
    var idKecamatanTimeout;
    $('#f_id_kecamatan').on('keyup', function() {
        var idKecamatan = $(this).val().trim();
        var $idKecamatanMsg = $('#id-kecamatan-message');
        
        // Jika mode edit, skip validasi
        if ($('input[name="id"]').val() != '') {
            isIdKecamatanValid = true;
            $idKecamatanMsg.html('');
            updateSaveButton();
            return;
        }
        
        if (idKecamatan == '') {
            $idKecamatanMsg.html('');
            isIdKecamatanValid = false;
            updateSaveButton();
            return;
        }
        
        clearTimeout(idKecamatanTimeout);
        idKecamatanTimeout = setTimeout(function() {
            var params = {
                Module: MyApp.curMod,
                option: 'PUBLIC',
                action: 'checkIdKecamatan',
                id_kecamatan: idKecamatan
            };
            
            MyApp.ajax(params).done(function(resp) {
                if (resp.success) {
                    if (resp.exists) {
                        $idKecamatanMsg.html('ID Kecamatan Telah Digunakan').css('color', 'red');
                        isIdKecamatanValid = false;
                    } else {
                        $idKecamatanMsg.html('ID Kecamatan Tersedia').css('color', 'green');
                        isIdKecamatanValid = true;
                    }
                    updateSaveButton();
                }
            });
        }, 500);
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
            action: 'pdf',
            export_type: 'stream'
        }
        MyApp.ajax(params).done(function(resp) {
            if (resp.success) {
                MyApp.openPdf(resp.filename, 'export_pdf');
            }
        });
    };

    /*Print Halaman*/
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
                        data2[i]={};data2[i].id_kecamatan = nama=resp.result[i].id_kecamatan;data2[i].nama_kecamatan = nama=resp.result[i].nama_kecamatan;data2[i].id_kabupaten = nama=resp.result[i].id_kabupaten;data2[i].keterangan = nama=resp.result[i].keterangan;data2[i].tanggal_input = nama=resp.result[i].tanggal_input;data2[i].user_input = nama=resp.result[i].user_input;data2[i].tanggal_update = nama=resp.result[i].tanggal_update;data2[i].user_update = nama=resp.result[i].user_update;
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
                    dataRow.judul = "Reff Kecamatan";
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
            // The key name on the left side is the name attribute
            // of an input field. Validation rules are defined
            // on the right side
            id_kecamatan: 'required',
            nama_kecamatan: 'required',
            id_kabupaten: 'required'
        },
        // Specify validation error messages
        messages: {
            id_kecamatan: 'Silahkan Isi Data Id Kecamatan',
            nama_kecamatan: 'Silahkan Isi Data Nama Kecamatan',
            id_kabupaten: 'Silahkan Isi Data Id Kabupaten'
        },
        // Make sure the form is submitted to the destination defined
        // in the "action" attribute of the form when valid
        submitHandler: function(form) {
            // form.submit();
            simpanData();
        }
    });

    /*hapus data*/
    var hapus = function(dataForm) {
            params = {
                option: 'PUBLIC',
                action: 'delete',
                data: dataForm
            };
            MyApp.ajax(params).done(function(resp) {
                if (resp.success == true) {
                    alert(resp.msg);
                    MyApp.$me.selectorTable.ajax.reload();
                }
            })
        }
        // simulasi loading... hide setelah 500ms
    $('.modal-backdrop').addClass('hide');
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);
})();

//# sourceURL=ReffKecamatan.js