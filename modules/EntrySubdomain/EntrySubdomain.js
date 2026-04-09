// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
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
            {"data": "nama"},{"data": "url"},{"data": "urldev"},{"data": "id_server"},{"data": "pemilik"},{"data": "pengembang"},{"data": "tahun"},{"data": "keterangan"},{"data": "is_spasial"},{"data": "useAPI"},{"data": "sdm"},{"data": "layanan"},{"data": "produk"},{"data": "jenis"},{"data": "platform"},{"data": "tgl_launching"},{"data": "created_date"},{"data": "update_date"},{"data": "user_input"},{"data": "user_update"},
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
                MyApp.setFormValues(idForm, dataRow);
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
                        data2[i]={};data2[i].id = nama=resp.result[i].id;data2[i].nama = nama=resp.result[i].nama;data2[i].url = nama=resp.result[i].url;data2[i].urldev = nama=resp.result[i].urldev;data2[i].id_server = nama=resp.result[i].id_server;data2[i].pemilik = nama=resp.result[i].pemilik;data2[i].pengembang = nama=resp.result[i].pengembang;data2[i].tahun = nama=resp.result[i].tahun;data2[i].keterangan = nama=resp.result[i].keterangan;data2[i].is_spasial = nama=resp.result[i].is_spasial;data2[i].useAPI = nama=resp.result[i].useAPI;data2[i].sdm = nama=resp.result[i].sdm;data2[i].layanan = nama=resp.result[i].layanan;data2[i].produk = nama=resp.result[i].produk;data2[i].jenis = nama=resp.result[i].jenis;data2[i].platform = nama=resp.result[i].platform;data2[i].tgl_launching = nama=resp.result[i].tgl_launching;data2[i].created_date = nama=resp.result[i].created_date;data2[i].update_date = nama=resp.result[i].update_date;data2[i].user_input = nama=resp.result[i].user_input;data2[i].user_update = nama=resp.result[i].user_update;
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
            id: 'required',nama: 'required',url: 'required',urldev: 'required',id_server: 'required',pemilik: 'required',pengembang: 'required',tahun: 'required',keterangan: 'required',is_spasial: 'required',useAPI: 'required',sdm: 'required',layanan: 'required',produk: 'required',jenis: 'required',platform: 'required',tgl_launching: 'required',created_date: 'required',update_date: 'required',user_input: 'required',user_update: 'required',
            kode: "required",
            lapangan_usaha: "required",
        },
        // Specify validation error messages
        messages: {
            id: 'Silahkan Isi Data Id',nama: 'Silahkan Isi Data Nama',url: 'Silahkan Isi Data Url',urldev: 'Silahkan Isi Data Urldev',id_server: 'Silahkan Isi Data Id Server',pemilik: 'Silahkan Isi Data Pemilik',pengembang: 'Silahkan Isi Data Pengembang',tahun: 'Silahkan Isi Data Tahun',keterangan: 'Silahkan Isi Data Keterangan',is_spasial: 'Silahkan Isi Data Is Spasial',useAPI: 'Silahkan Isi Data Use',sdm: 'Silahkan Isi Data Sdm',layanan: 'Silahkan Isi Data Layanan',produk: 'Silahkan Isi Data Produk',jenis: 'Silahkan Isi Data Jenis',platform: 'Silahkan Isi Data Platform',tgl_launching: 'Silahkan Isi Data Tgl Launching',created_date: 'Silahkan Isi Data Created Date',update_date: 'Silahkan Isi Data Update Date',user_input: 'Silahkan Isi Data User Input',user_update: 'Silahkan Isi Data User Update',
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

//# sourceURL=EntrySubdomain.js