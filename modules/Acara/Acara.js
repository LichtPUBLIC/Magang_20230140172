// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
    MyApp.$me.nomor = 0;
    MyApp.$me.index = 0;
    MyApp.$me.dataRow = [];
    MyApp.$me.draw = 0;
    MyApp.$me.aksi = 'add';
    MyApp.$me.item = [];
    MyApp.$me.previousItem = {};
    
    var cek = '0';
    var id_ruang = '';
    var idForm = $('#form-search');
    
    // Jangan inisialisasi datepicker/timepicker di sini karena elemen belum ada di DOM
    // Akan diinisialisasi saat modal dibuka
    
    // Initialize DataTable with server-side processing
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

                // Add filter data
                var formData = $('#formCari').serializeArray();
                $.each(formData, function(i, field){
                    d[field.name] = field.value;
                });
                return d;
            }
        },
        "columns": [
            {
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
            {"data": "nama_acara"},
            {"data": "nama_gedung"},
            {"data": "nama_ruang"},
            {"data": "nama_unit_kerja_lengkap"},
            {"data": "seksi_penyelengara"},
            {"data": "tanggal"},
            {"data": "jam_mulai"},
            {"data": "jam_selesai"},
            {"data": "sifat_acara"}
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
                '<i class="fa fa-plus"></i> <span> Entry Acara</span>' +
                '</button>';
            $('#datatable_fixed_column_filter').append(button);
            
            $('.btTop').click(function() {
                aksi = $(this).data('aksi');
                if (aksi === 'add') {
                    document.getElementById("save").disabled = true;
                    document.getElementById("validasi").disabled = false;
                    cek = '1';
                    $('#myModal').modal('show');
                    $('#form-search').trigger("reset");
                    $('#acara-first').trigger("click");
                    $(".id_acara").val('');
                    $(".perulangan").val('0');
                    $(".id_acara").hide();
                    $('.jadwal').empty();
                    $("#addjadwal").show();
                    $('.table-undangan').hide();
                    $('.iacara').hide();
                    $('.close2').hide();
                    
                    // Inisialisasi datepicker dan timepicker setelah modal dibuka
                    setTimeout(function() {
                        initDatepicker();
                        initTimepicker();
                    }, 100);
                } else if (aksi === 'refresh') {
                    MyApp.$me.selectorTable.ajax.reload();
                }
            });
            
            selectortable = $('table');
            
            /* Update data */
            selectortable.on('click', '.btUpdate', function() {
                $('#form-search').trigger("reset");
                cek = '0';
                $('#myModal').modal('show');
                $('#acara-first').trigger("click");
                
                index = $(this).data('index');
                dataRow = MyApp.$me.dataRow[index];
                
                // Set form values
                $('.id_acara').val(dataRow.id_acara);
                $('#nama_acara').val(dataRow.nama_acara);
                $('#seksi_penyelengara').val(dataRow.seksi_penyelengara);
                $('#user').val(dataRow.user);
                $('#sifat_acara').val(dataRow.sifat_acara);
                $('#cb-instansi').val(dataRow.penyelenggara);
                $('#cb-gedung').val(dataRow.id_gedung);
                $('#jam_mulai0').val(dataRow.jam_mulai);
                $('#jam_selesai0').val(dataRow.jam_selesai);
                $('#tanggal0').val(dataRow.date2); 
                $('#id_jadwal').val(dataRow.id_jadwal);
                
                // Inisialisasi datepicker dan timepicker setelah set value
                setTimeout(function() {
                    initDatepicker();
                    initTimepicker();
                }, 100);
                
                if (dataRow.id_ruang != '') {
                    $('#cb-ruang').html('');
                    $('#cb-ruang').append('<option value="' + dataRow.id_ruang + '">' + dataRow.kode_ruang + ' - ' + dataRow.nama_ruang + '</option>');
                    $('.cb-ruang').val(dataRow.id_ruang);
                } else {
                    $('#cb-ruang').html('');
                }
                
                $('.table-undangan').show();
                $('.iacara').show();
                $('.close2').show();
                $('.table-undangan').jsGrid("loadData");
                
                var judul = dataRow.nama_acara;
                var jdl = "Nama Acara : " + judul;
                $('#judul').text(jdl);
                $(".id_acara").hide();
                $(".appendex").hide();
                document.getElementById("save").disabled = true;
                document.getElementById("validasi").disabled = false;
            });

            /* Hapus data */
            selectortable.on('click', '.btHapus', function() {
                index = $(this).data('index');
                dataRow = MyApp.$me.dataRow[index];
                konfirmasi = confirm('Apakah anda yakin ingin menghapus data ' + dataRow.nama_acara);
                if (konfirmasi) {
                    hapus(dataRow);
                }
            });
        }
    });

    function initDatepicker() {
        if ($(".datepicker").length > 0 && typeof $.fn.datepicker !== 'undefined') {
            $(".datepicker").datepicker({
                format: 'yyyy-mm-dd',
                autoclose: true
            });
        } else if (typeof $.fn.datepicker === 'undefined') {
            console.warn('Bootstrap Datepicker plugin is not loaded. Please include bootstrap-datepicker.js');
        }
    }

    function initTimepicker() {
        if ($(".timepicker").length > 0 && typeof $.fn.timepicker !== 'undefined') {
            $(".timepicker").timepicker({
                minuteStep: 15,
                showInputs: false,
                use24hours: true,
                format: 'HH:mm',
                template: 'dropdown',
                showMeridian: false
            }).on('show.timepicker', function(e) {
                setTimeout(function() {
                    $('.bootstrap-timepicker-widget').removeClass('timepicker-orient-bottom');
                    $('.bootstrap-timepicker-widget').addClass('timepicker-orient-top');
                    $('.bootstrap-timepicker-widget').css({top: '402px'});
                }, 1);
            });
        } else if (typeof $.fn.timepicker === 'undefined') {
            console.warn('Bootstrap Timepicker plugin is not loaded. Please include bootstrap-timepicker.js');
        }
    }

    // Filter form submission
    $('#formCari').on('submit', function(e) {
        e.preventDefault();
        MyApp.$me.selectorTable.ajax.reload();
    });

    $('.btTampilkan').on('click', function(e) {
        e.preventDefault();
        MyApp.$me.selectorTable.ajax.reload();
    });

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
                        data2[i]={};
                        data2[i].nama_acara = resp.result[i].nama_acara;
                        data2[i].nama_gedung = resp.result[i].nama_gedung;
                        data2[i].nama_ruang = resp.result[i].nama_ruang;
                        data2[i].nama_unit_kerja_lengkap = resp.result[i].nama_unit_kerja_lengkap;
                        data2[i].seksi_penyelengara = resp.result[i].seksi_penyelengara;
                        data2[i].tanggal = resp.result[i].tanggal;
                        data2[i].jam_mulai = resp.result[i].jam_mulai;
                        data2[i].jam_selesai = resp.result[i].jam_selesai;
                        data2[i].sifat_acara = resp.result[i].sifat_acara;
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
                    dataRow.judul = "Acara";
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

    // Save button handler
    $('#save').on("click", function() {
        var nama_acara = $('#nama_acara').val();
        var user = $('#user').val();
        var penyelenggara = $('#cb-instansi').val();
        var tgl = $('#tanggal0').val();
        var jam_mulai = $('#jam_mulai0').val();
        var jam_selesai = $('#jam_selesai0').val();
        var id_ruang = $('#cb-ruang').val();
        var id_gedung = $('#cb-gedung').val();
        var sifat_acara = $('#sifat_acara').val();
        var seksi_penyelengara = $('#seksi_penyelengara').val();

        var x = jam_mulai.split(":");
        var y = jam_selesai.split(":");
        var d = new Date(1111, 1, 1, x[0], x[1], 0, 0);
        var e = new Date(1111, 1, 1, y[0], y[1], 0, 0);
         
        if (nama_acara == "") {
            alert('Nama acara masih kosong');       
        } else if(penyelenggara == ""){
            alert('Penyelenggara masih kosong');    
        } else if(seksi_penyelengara == ""){
            alert('Seksi penyelenggara masih kosong');    
        } else if(tgl == ""){
            alert('Tanggal masih kosong');  
        } else if(tgl == "0000-00-00"){
            alert('Format tanggal salah');
        } else if(jam_mulai == ""){
            alert('Waktu mulai masih kosong'); 
        } else if(d.getTime() >= e.getTime()){
            alert('Waktu mulai lebih besar dari waktu selesai');  
        } else if(jam_selesai == ""){
            alert('Waktu selesai masih kosong');  
        } else if(id_gedung == ""){
            alert('Gedung masih kosong');
        } else if(id_ruang == ""){
            alert('Ruang masih kosong'); 
        } else if(sifat_acara == ""){
            alert('Sifat acara masih kosong');    
        } else if(user == ""){
            alert('User input masih kosong');        
        } else {
            var datastring = $('#form-search').serializeArray();
            var params = {
                option: 'save',
                action: 'data',
                flag: cek,
                data: datastring,
            }

            MyApp.ajax(params).done(function(resp) {
                if(resp.success){
                    MyApp.$me.selectorTable.ajax.reload();
                    alert(resp.msg);
                    $('.table-undangan').jsGrid("loadData");

                    if(cek=='1'){
                        var params = {
                            option: 'PUBLIC',
                            action: 'list',  
                            start: '',
                            limit:'',
                            id_ruang: '',
                        }
                        MyApp.ajax(params).done(function(resp) {
                            var acara = resp.data[0].id_acara;
                            var judul = resp.data[0].nama_acara;
                            $('.id_acara').val(acara);
                            var jdl = "Nama Acara : "+ judul;
                            $('#judul').text(jdl);
                        });
                    }
                    $('.table-undangan').show();
                    $('.iacara').show();
                    $('.close2').show();
                } else {
                    alert(resp.msg);
                    $('#first').find('span').trigger('click'); 
                }             
            })
        }
    });

    // Validasi button handler
    $('#validasi').on("click", function() {
        var nama_acara = $('#nama_acara').val();
        var user = $('#user').val();
        var penyelenggara = $('#cb-instansi').val();
        var tgl = $('#tanggal0').val();
        var jam_mulai = $('#jam_mulai0').val();
        var jam_selesai = $('#jam_selesai0').val();
        var id_ruang = $('#cb-ruang').val();
        var id_gedung = $('#cb-gedung').val();
        var sifat_acara = $('#sifat_acara').val();
        var seksi_penyelengara = $('#seksi_penyelengara').val();

        var x = jam_mulai.split(":");
        var y = jam_selesai.split(":");
        var d = new Date(1111, 1, 1, x[0], x[1], 0, 0);
        var e = new Date(1111, 1, 1, y[0], y[1], 0, 0);
         
        if (nama_acara == "") {
            alert('Nama acara masih kosong');       
        } else if(penyelenggara == ""){
            alert('Penyelenggara masih kosong');    
        } else if(seksi_penyelengara == ""){
            alert('Seksi penyelenggara masih kosong');    
        } else if(tgl == ""){
            alert('Tanggal masih kosong');  
        } else if(tgl == "0000-00-00"){
            alert('Format tanggal salah');
        } else if(jam_mulai == ""){
            alert('Waktu mulai masih kosong'); 
        } else if(d.getTime() >= e.getTime()){
            alert('Waktu mulai lebih besar dari waktu selesai');  
        } else if(jam_selesai == ""){
            alert('Waktu selesai masih kosong');  
        } else if(id_gedung == ""){
            alert('Gedung masih kosong');
        } else if(id_ruang == ""){
            alert('Ruang masih kosong'); 
        } else if(sifat_acara == ""){
            alert('Sifat acara masih kosong');    
        } else if(user == ""){
            alert('User input masih kosong');        
        } else {
            var datastring = $('#form-search').serializeArray();
            var params = {
                option: 'PUBLIC',
                action: 'validasi',
                flag: cek,
                data: datastring,
            }

            MyApp.ajax(params).done(function(resp) {
                if(resp.success){
                    alert(resp.msg);
                    document.getElementById("save").disabled = false;
                    document.getElementById("validasi").disabled = true;
                } else {
                    alert(resp.msg);
                }             
            })
        }
    });

    // Modal close handlers
    $('#close').on('click', function() {
        $('#myModal').modal('hide');
    });
    
    $('#close_sub').on('click', function() {
        $('#mySubModal').modal('hide');
    });

    // Load Gedung combo
    var params = {
        option: 'PUBLIC',
        action: 'gedungList'
    }
    MyApp.ajax(params).done(function(resp) {
        if (resp.success) {
            MyApp.$me.listInstansi = resp.result;
            var cbMaster = $('.cb-gedung');
            cbMaster.html('');
            cbMaster.append('<option value="">--Pilih Data--</option>');
            var data = resp.result;
            for (var i = 0; i < data.length; i++) {
                cbMaster.append('<option value="' + data[i].id_gedung + '">' +
                    data[i].nama_gedung + '</option>');
            }
        }
    });

    // Gedung change event
    $('.cb-gedung').on("change", function() {
        var params = {
            option: 'PUBLIC',
            action: 'ruangList',
            id_gedung: $('.cb-gedung').val(),
        }
        MyApp.ajax(params).done(function(resp) {
            if (resp.success) {
                MyApp.$me.listInstansi = resp.result;
                var cbMaster = $('.cb-ruang');
                cbMaster.html('');
                cbMaster.append('<option value="">--Pilih Data--</option>');
                var data = resp.result;
                for (var i = 0; i < data.length; i++) {
                    cbMaster.append('<option value="' + data[i].id_ruang + '">' +
                        data[i].kode_ruang + ' - ' +
                        data[i].nama_ruang + '</option>');
                }
            }
        });
    })

    // Load Ruang2 combo (for filter)
    var params = {
        option: 'PUBLIC',
        action: 'ruang2List',
    }
    MyApp.ajax(params).done(function(resp) {
        if (resp.success) {
            MyApp.$me.listInstansi = resp.result;
            var cbMaster = $('.cb-ruang2');
            cbMaster.html('');
            cbMaster.append('<option value="">--Semua Ruang--</option>');
            var data = resp.result;
            for (var i = 0; i < data.length; i++) {
                cbMaster.append('<option value="' + data[i].id_ruang + '">' +
                    data[i].kode_ruang + ' - ' +
                    data[i].nama_ruang + '</option>');
            }
        }
    });

    // Load Instansi combo
    var params = {
        option: 'PUBLIC',
        action: 'instansiList'
    }
    MyApp.ajax(params).done(function(resp) {
        if (resp.success) {
            MyApp.$me.instansiList = resp.result;
            var cbMaster = $('.cb-instansi');
            cbMaster.html('');
            cbMaster.append('<option value="">--Pilih Data--</option>');
            var data = resp.result;
            for (var i = 0; i < data.length; i++) {
                cbMaster.append('<option value="' + data[i].kode_unit_kerja + '">' + data[i].kode_unit_kerja + ' - ' +
                    data[i].nama_unit_kerja_lengkap + '</option>');
            }
        }
    });

    // Undangan modal
    $('#add_peserta').on('click', function() {
        cek = '1';
        $('#mySubModal').modal();
        $("#nama").val('');
        $("#jabatan").val('');
        $("#keterangan").val('');
    });

    $('#save_sub').on("click", function() {
        if (($('#nama').val() != '')) {
            var id_acara = $('#id_acara').val();
            var nama = $('#nama').val();
            var jabatan = $('#jabatan').val();
            var keterangan = $('#keterangan').val();

            var params = {
                option: 'undangan',
                action: 'edit',
                flag: cek,
                id_acara: id_acara,
                nama: nama,
                jabatan: jabatan,
                keterangan: keterangan,
            }

            MyApp.ajax(params).done(function(resp) {
                if (resp.success) {
                    $('.table-undangan').jsGrid("loadData");
                    alert(resp.msg);
                    $('#mySubModal').modal('hide');
                } else {
                    alert(resp.msg);
                }
            })
        } else {
            alert("Nama peserta masih kosong!");
        }
    });

    // Undangan jsGrid
    $('.table-undangan').jsGrid({
        width: '100%',
        height: 350,
        inserting: false,
        editing: true,
        sorting: true,
        autoload: true,
        deleteConfirm: "Yakin akan menghapus data yg dipilih?",
        invalidMessage: "Ada data yang tidak valid!",

        controller: {
            loadData: function(item, filter) {
                var d = $.Deferred();
                items = {};

                items.id_acara = $(".id_acara").val();

                var params = {
                    option: 'undangan',
                    action: 'list',
                    data: items,
                }
                MyApp.ajax(params).done(function(resp) {
                    $.map(resp.result, function(item, itemIndex) {
                        return $.extend(item, {
                            "Index": itemIndex + 1
                        });
                    });
                    d.resolve(resp.result);
                });
                return d.promise();
            },
            updateItem: function(item, editedItem) {
                var d = $.Deferred();

                var params = {
                    option: 'undangan',
                    action: 'edit',
                    flag: "0",
                    nama: item.nama,
                    jabatan: item.jabatan,
                    keterangan: item.keterangan,
                    id_undangan: item.id_undangan,
                    id_acara: $("#id_acara").val(),
                }
                MyApp.ajax(params).done(function(resp) {
                    if (resp.success) {
                        d.resolve(item);
                        alert(resp.msg);
                        $('.table-undangan').jsGrid("loadData");
                    } else {
                        d.resolve(MyApp.$me.previousItem);
                        alert("Update Gagal\n" + resp.msg);
                    }
                });
                return d.promise();
            },

            deleteItem: function(item) {
                var d = $.Deferred();
                items = {};
                items.id_undangan = item.id_undangan;

                var params = {
                    option: 'undangan',
                    action: 'del',
                    data: items
                }
                MyApp.ajax(params).done(function(resp) {
                    if (resp.success) {
                        d.resolve(item);
                        alert(resp.msg);
                        $('.table-undangan').jsGrid("loadData");
                    }
                });
                return d.promise();
            },
        },
        fields: [{
            title: "Aksi",
            type: 'control',
            width: 50
        }, {
            name: "Index",
            type: "number",
            title: "No",
            width: 40,
            editing: false,
            visible: true,
            inserting: false,
            align: "center"
        }, {
            name: "nama",
            type: "text",
            title: "Nama Peserta",
            width: 200,
            validate: "required"
        }, {
            name: "jabatan",
            type: "text",
            title: "Jabatan",
            width: 200
        }, {
            name: "keterangan",
            type: "text",
            title: "Keterangan",
            width: 200
        }],
        onItemUpdating: function(args) {
            MyApp.$me.previousItemAction = args.previousItem;
        }
    });

    $('.peserta').on('input', function(e) {
        var key = this.value;
        $('.table-undangan tbody tr').each(function(index) {
            if (key.length < 3) {
                $(this).show();
            } else {
                if ($(this).text().toLowerCase().indexOf(key) === -1) {
                    $(this).hide();
                } else {
                    $(this).show();
                }
            }
        })
    });

    /* Hapus data */
    var hapus = function(dataForm) {
        params = {
            option: 'delete',
            action: 'data',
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

    // Simulasi loading... hide setelah 500ms
    $('.modal-backdrop').addClass('hide');
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);
})();

//# sourceURL=Acara.js
