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
            {"data": "acara"},{"data": "tanggal"},{"data": "jam_mulai"},{"data": "tempat"},{"data": "pelaksana"},{"data": "menghadiri"},{"data": "penerima"},{"data": "keterangan"},{"data": "user_input"},{"data": "tgl_input"},{"data": "user_update"},{"data": "tgl_update"},{"data": "pimpinan"},{"data": "status_acara"},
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
                
                // Konversi datetime ke date untuk input type="date"
                if (dataRow.tanggal && dataRow.tanggal.length > 10) { dataRow.tanggal = dataRow.tanggal.substring(0, 10); }
                if (dataRow.tgl_input && dataRow.tgl_input.length > 10) { dataRow.tgl_input = dataRow.tgl_input.substring(0, 10); }
                if (dataRow.tgl_update && dataRow.tgl_update.length > 10) { dataRow.tgl_update = dataRow.tgl_update.substring(0, 10); }
                
                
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
                        data2[i]={};data2[i].acara = nama=resp.result[i].acara;data2[i].tanggal = nama=resp.result[i].tanggal;data2[i].jam_mulai = nama=resp.result[i].jam_mulai;data2[i].tempat = nama=resp.result[i].tempat;data2[i].pelaksana = nama=resp.result[i].pelaksana;data2[i].menghadiri = nama=resp.result[i].menghadiri;data2[i].penerima = nama=resp.result[i].penerima;data2[i].keterangan = nama=resp.result[i].keterangan;data2[i].user_input = nama=resp.result[i].user_input;data2[i].tgl_input = nama=resp.result[i].tgl_input;data2[i].user_update = nama=resp.result[i].user_update;data2[i].tgl_update = nama=resp.result[i].tgl_update;data2[i].pimpinan = nama=resp.result[i].pimpinan;data2[i].status_acara = nama=resp.result[i].status_acara;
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
                    dataRow.judul = "Agenda";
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
            acara: 'required',tanggal: 'required',jam_mulai: 'required',tempat: 'required',pelaksana: 'required',menghadiri: 'required',penerima: 'required',keterangan: 'required',user_input: 'required',tgl_input: 'required',user_update: 'required',tgl_update: 'required',pimpinan: 'required',status_acara: 'required',
            kode: "required",
            lapangan_usaha: "required",
        },
        // Specify validation error messages
        messages: {
            acara: 'Silahkan Isi Data Acara',tanggal: 'Silahkan Isi Data Tanggal',jam_mulai: 'Silahkan Isi Data Jam Mulai',tempat: 'Silahkan Isi Data Tempat',pelaksana: 'Silahkan Isi Data Pelaksana',menghadiri: 'Silahkan Isi Data Menghadiri',penerima: 'Silahkan Isi Data Penerima',keterangan: 'Silahkan Isi Data Keterangan',user_input: 'Silahkan Isi Data User Input',tgl_input: 'Silahkan Isi Data Tgl Input',user_update: 'Silahkan Isi Data User Update',tgl_update: 'Silahkan Isi Data Tgl Update',pimpinan: 'Silahkan Isi Data Pimpinan',status_acara: 'Silahkan Isi Data Status Acara',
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

//# sourceURL=Agenda.js