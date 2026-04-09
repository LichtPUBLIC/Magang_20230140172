// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
    MyApp.$me.nomor = 0;
    MyApp.$me.index = 0;
    MyApp.$me.dataRow = [];
    MyApp.$me.draw = 0;
    MyApp.$me.aksi = 'add';
    var idForm = $('#form_input');

    // Tampilkan field user_update dan update_date hanya saat edit
    $('#myModal').on('show.bs.modal', function() {
        var mode = window.MyApp && MyApp.$me && MyApp.$me.aksi ? MyApp.$me.aksi : 'add';
        if (mode === 'update') {
            $('#group_user_update').show();
            $('#group_update_date').show();
        } else {
            $('#group_user_update').hide();
            $('#group_update_date').hide();
        }
    });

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
            'pageLength', 'copy', 'excel', 'pdf', 'print'
        ],
        ajax: {
            url: "service.php",
            method: "POST",
            data: {
                Module: MyApp.curMod,
                option: "PUBLIC",
                action: "list",
                draw: function() {
                    MyApp.$me.draw++;
                    return MyApp.$me.draw;
                }
            }
        },
        "columns": [{
                "data": "id",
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
            // {"data": "id"},
            // {"data": "id_server"},
            // {"data": "is_spasial"},
            // {"data": "jenis"},
            // {"data": "keterangan"},
            // {"data": "layanan"},
            {"data": "nama"},
            {"data": "pemilik"},
            {"data": "url"},
            {"data": "pengembang"},
            // {"data": "platform"},
            // {"data": "produk"},
            // {"data": "sdm"},
            {"data": "tahun"},
            {"data": "tgl_launching"},
            {"data": "user_update"},
            {"data": "update_date"},
            // {"data": "urldev"},
            // {"data": "useAPI"},
            // {"data": "user_input"},
            // {"data": "user_update"},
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

                $.each(dataRow, function(key, value) {
                    let $field;
                    if (key == 'platform') {
                        $field = $('[name="' + key + '[]"]');
                    }else{
                        $field = $('[name="' + key + '"]');
                    }
                    if ($field.is(':checkbox')) {
                        console.log('masukcekbox');
                        // Untuk checkbox
                        let valueArray = value.split(','); // Ubah string menjadi array
                        $.each(valueArray, function(index, val) {
                            $field.filter('[value="' + val.trim() + '"]').prop('checked', true);
                        });
                    } else if ($field.is(':radio')) {
                        console.log('masukradio');
                        // Untuk radio button
                        $field.filter('[value="' + value + '"]').prop('checked', true);
                    } else if ($field.is('select')) {
                        console.log('masukselect');
                        // Untuk dropdown (single/multiple)
                        let valueArray = value.split(','); // Ubah string menjadi array
                        $field.val(valueArray);
                    } else {
                        // Untuk input text, textarea, dll
                        if((key == 'update_date' || key == 'created_date') && value){
                            value = value.replace(' ', 'T');
                        }
                        $field.val(value);
                    }
                });

                // Ensure ID is populated if key case mismatch
                if (!dataRow['id'] && dataRow['ID']) {
                     $('[name="id"]').val(dataRow['ID']);
                }


                // MyApp.setFormValues(idForm, dataRow);
                // console.log(dataRow)
            });

            /*Hapus data*/
            selectortable.on('click', '.btHapus', function() {
                index = $(this).data('index');
                dataRow = MyApp.$me.dataRow[index];
                konfirmasi = confirm('Apakah anda yakin ingin menghapus data ' + dataRow.id);
                if (konfirmasi) {
                    hapus(dataRow);
                }
            });

        }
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
    var print_hal = function() {
        var params = {
            option: 'PUBLIC',
            action: 'listPrint'
        }
        MyApp.ajax(params).done(function(resp) {
            console.log(resp);
            if (resp.success) {
                MyApp.loadModuleFile('template/tpl_pdf.html', function(tpl) {
                    var dataRow = [];
                    data2 = [];
                    for (i = 0; i < resp.result.length; i++) {
                        data2[i]={};data2[i].created_date = nama=resp.result[i].created_date;data2[i].id = nama=resp.result[i].id;data2[i].id_server = nama=resp.result[i].id_server;data2[i].is_spasial = nama=resp.result[i].is_spasial;data2[i].jenis = nama=resp.result[i].jenis;data2[i].keterangan = nama=resp.result[i].keterangan;data2[i].layanan = nama=resp.result[i].layanan;data2[i].nama = nama=resp.result[i].nama;data2[i].pemilik = nama=resp.result[i].pemilik;data2[i].platform = nama=resp.result[i].platform;data2[i].produk = nama=resp.result[i].produk;data2[i].sdm = nama=resp.result[i].sdm;data2[i].tahun = nama=resp.result[i].tahun;data2[i].tgl_launching = nama=resp.result[i].tgl_launching;data2[i].update_date = nama=resp.result[i].update_date;data2[i].url = nama=resp.result[i].url;data2[i].urldev = nama=resp.result[i].urldev;data2[i].useAPI = nama=resp.result[i].useAPI;data2[i].user_input = nama=resp.result[i].user_input;data2[i].user_update = nama=resp.result[i].user_update;
                    }

                    dataRow.value = data2;
                    dataRow.judul = "Data Print ";
                    tpl = tpl + "<script type='javascript'>$(document).ready(function() { window.print() })</script>";
                    var rendered = Mustache.render(tpl, dataRow);
                    var win = window.open("", "Title", "toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=yes, resizable=yes, width=1200, height=600");
                    win.document.body.innerHTML = rendered;
                    win.print();
                }).done(function() {

                });
            }
        });
    };

    /*simpan form*/
    var simpanData = function() {
        idForm = $('#form_input');
        // dataForm = MyApp.getFormValues(idForm);
        dataForm = idForm.serializeArray();
        let dataObj = {};
        $.each(dataForm, function(index, field) {
            // dataObj[field.name] = field.value;
            if (dataObj[field.name]) {
                // Jika sudah ada field dengan nama yang sama, gabungkan nilai dengan koma
                dataObj[field.name] += ',' + field.value;
            } else {
                // Jika belum ada, masukkan nilai pertama
                dataObj[field.name] = field.value;
            }

          });
        
        // Manual fix: Ensure ID is key present for update action
        if (MyApp.$me.aksi === 'update' && !dataObj['id']) {
            dataObj['id'] = $('input[name="id"]').val();
        }

        let cleanDataObj = {};
        $.each(dataObj, function(key, value) {
            let cleanKey = key.replace(/\[\]$/, ''); // Hapus tanda []
            // Fix datetime format for update_date
            /*
            if ((cleanKey == 'update_date' || cleanKey == 'created_date') && typeof value === 'string' && value.indexOf('T') > -1) {
                value = value.replace('T', ' ');
                if(value.length == 16) value += ':00';
            }
            */
            cleanDataObj[cleanKey] = value;
        });
        console.log(cleanDataObj)
        params = {
            option: 'PUBLIC',
            action: MyApp.$me.aksi,
            data: cleanDataObj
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
            created_date: 'required',id: 'required',id_server: 'required',is_spasial: 'required',jenis: 'required',keterangan: 'required',layanan: 'required',nama: 'required',pemilik: 'required',platform: 'required',produk: 'required',sdm: 'required',tahun: 'required',tgl_launching: 'required',update_date: 'required',url: 'required',urldev: 'required',useAPI: 'required',user_input: 'required',user_update: 'required',
            kode: "required",
            lapangan_usaha: "required",
        },
        // Specify validation error messages
        messages: {
            created_date: 'Silahkan Isi Data Created Date',id: 'Silahkan Isi Data Id',id_server: 'Silahkan Isi Data Id Server',is_spasial: 'Silahkan Isi Data Is Spasial',jenis: 'Silahkan Isi Data Jenis',keterangan: 'Silahkan Isi Data Keterangan',layanan: 'Silahkan Isi Data Layanan',nama: 'Silahkan Isi Data Nama',pemilik: 'Silahkan Isi Data Pemilik',platform: 'Silahkan Isi Data Platform',produk: 'Silahkan Isi Data Produk',sdm: 'Silahkan Isi Data Sdm',tahun: 'Silahkan Isi Data Tahun',tgl_launching: 'Silahkan Isi Data Tgl Launching',update_date: 'Silahkan Isi Data Update Date',url: 'Silahkan Isi Data Url',urldev: 'Silahkan Isi Data Urldev',useAPI: 'Silahkan Isi Data Use',user_input: 'Silahkan Isi Data User Input',user_update: 'Silahkan Isi Data User Update',
            kode: "Silahkan Isi Data Kode",
            lapangan_usaha: "Silahkan Isi Data Lapangan Usaha",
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
                } else {
                    alert(resp.msg);
                }
            })
        }
        // simulasi loading... hide setelah 500ms
    $('.modal-backdrop').addClass('hide');
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);
})();

//# sourceURL=DataSubdomain.js