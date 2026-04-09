// Script ini akan dijalankan setelah template utama *.html selesai di load
function nextTab(elem) {
    $(elem).next().find('a[data-toggle="tab"]').click();

}
function prevTab(elem) {
    $(elem).prev().find('a[data-toggle="tab"]').click();
}

(function() {
    MyApp.renderMainTpl();
    MyApp.loadModuleCss();
    jsGrid.validators.moduleId = {
        message: 'Module ID harus lowercase, pemisah tanda strip',
        validator: function(value, item) {
            return /^[a-z-]+$/.test(value);
        }
    }

    document.getElementById("save").disabled = true;

    $(".datepicker").datepicker();
    // $(".timepicker").timepicker();
    $(".timepicker2").timepicker({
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
    $(".clockpicker").clockpicker({
        placement: 'top',
        // align: 'left',
        donetext: 'Done'
    });
    

    // $( ".jam" ).datetimepicker({format: 'yyyy-mm-dd hh:ii'});

    var i = 0;
    MyApp.$me.item = [];
    var cek = '0';
    var id_ruang = '';
    var mycek = '0';
    var acara1 = '0';

    var prevCellVal = { cellId: undefined, value: undefined };
    var prevCell1Val = { cellId: undefined, value: undefined };
    var prevCell2Val = { cellId: undefined, value: undefined };


    MyApp.module.tableAcara = MyApp.$me('.table-acara');
    var maxH = MyApp.getContentHeight() - 100;

    // inisialisasi jsGrid
    MyApp.module.tableAcara.jsGrid({
        width: '100%',
        height: maxH,
        noDataContent: "Not found",
        inserting: false,
        editing: false,
        // filtering: true,
        sorting: true,
        autoload: true,
        // paging: true,
        pageLoading: true,
        // pageSize: 15,
        pageIndex: 1,
        pageButtonCount: 5,
        deleteConfirm: "Yakin akan menghapus data yg dipilih?",
        invalidMessage: "Ada data yang tidak valid!",
        controller: {
            loadData: function(filter) {
                var d = $.Deferred();
                var ruang = '';
                var startIndex = (filter.pageIndex - 1) * filter.pageSize;

                if (id_ruang == '') {
                    ruang = '0';
                } else {
                    ruang = id_ruang;
                }
                var params = {
                    option: 'data',
                    action: 'list',
                    start: startIndex,
                    limit: filter.pageSize,
                    id_ruang: ruang,
                }
                    // console.log(ruang);
                    MyApp.ajax(params).done(function(resp) {
                        $.map(resp.result, function(item, itemIndex) {
                            return $.extend(item, {
                                "Index": itemIndex + 1
                            });
                        });
                        var rsl = {
                            data: resp.result,
                            itemsCount: resp.total
                        };

                    // console.log(rsl);
                    d.resolve(rsl);


                });
                // $('#table-sub').jsGrid("loadData");
                return d.promise();
            },


        },
        fields: [{
            name: "Index",
            title: "No",
            type: "number",
            width: 40,
            fediting: false,
            visible: true,
            align: "center",
        }, {
            title: 'Aksi',
            type: 'control',
            width: 70,
            editButton: false,
            deleteButton: false,
            itemTemplate: function(val, item) {

                var $result = jsGrid.fields.control.prototype.itemTemplate.apply(this, arguments);
                MyApp.$me.item[i] = item;
                // console.log(MyApp.$me.item[i]);
                document.getElementById("save").disabled = true;
                document.getElementById("validasi").disabled = false;


                var button = $('<i  data-index=' + i + ' data-aksi="edit" class="fa fa-edit item-edit"></i> ' +
                    '<i data-index=' + i + ' data-aksi="del" class="fa fa-trash item-delete"></i>').click(function(val, item) {
                        aksi = $(this).data('aksi');

                        if (aksi == "edit") {
                            $('#myModal').modal();

                            cek = '0';

                            index = $(this).data('index');
                            var id_form = $('#form-search');
                            MyApp.setFormValues(id_form, MyApp.$me.item[index]);
                            $('#cb-gedung').val(MyApp.$me.item[index].id_gedung);
                            $('#cb-instansi').val(MyApp.$me.item[index].penyelenggara);
                            $('.id_acara').val(MyApp.$me.item[index].id_acara);
                            $('#jam_mulai0').val(MyApp.$me.item[index].jam_mulai);
                            $('#jam_selesai0').val(MyApp.$me.item[index].jam_selesai);
                            $('#tanggal0').val(MyApp.$me.item[index].date2); 
                            $('#id_jadwal').val(MyApp.$me.item[index].id_jadwal);
                            $('#user').val(MyApp.$me.item[index].user);

                            $(".timepicker").timepicker({
                                minuteStep: 15,
                                showInputs: false,
                                use24hours: true,
                                format: 'HH:mm',
                                // defaultTime: '00:00',
                                template: 'dropdown',
                                showMeridian: false
                            }).on('show.timepicker', function(e) {
                                setTimeout(function() {
                                    $('.bootstrap-timepicker-widget').removeClass('timepicker-orient-bottom');
                                    $('.bootstrap-timepicker-widget').addClass('timepicker-orient-top');
                                    $('.bootstrap-timepicker-widget').css({top: '402px'});
                                }, 1);
                            });

                            if (MyApp.$me.item[index].id_ruang != '') {
                                $('#cb-ruang').html('');
                                $('#cb-ruang').append('<option value="' + MyApp.$me.item[index].id_ruang + '">' + MyApp.$me.item[index].kode_ruang + ' - ' + MyApp.$me.item[index].nama_ruang + '</option>');
                                $('.cb-ruang').val(MyApp.$me.item[index].id_ruang);
                            } else {
                                $('#cb-ruang').html('');
                            }
                            $('.table-undangan').show();
                            $('.iacara').show();
                            $('.close2').show();
                            $('.table-undangan').jsGrid("loadData");

                            var judul = MyApp.$me.item[index].nama_acara;
                            var jdl = "Nama Acara : " + judul;
                            $('#judul').text(jdl);
                            $(".id_acara").hide();
                            $(".appendex").hide();
                            $('#acara-first').trigger("click");


                        } else if (aksi == "del") {
                            var r = confirm("Apakah Anda yakin akan menghapus data ini?");
                            if (r == true) {
                                var d = $.Deferred();
                                index = $(this).data('index');
                                items = {};
                                items.id_acara = MyApp.$me.item[index].id_acara;

                                var params = {
                                    option: 'delete',
                                    action: 'data',
                                    data: items,
                                }
                                MyApp.ajax(params).done(function(resp) {
                                    if (resp.success) {
                                        d.resolve(item);
                                        alert(resp.msg);
                                        MyApp.module.tableAcara.jsGrid("loadData");
                                    }
                                });
                                return d.promise();
                            }
                        }
                    });

                    i++;
                    return $result.add(button);
                }


            }, {
                name: "nama_acara",
                title: 'Nama Acara',
                type: "text",
                width: 300,
                editing: false,
                cellattr: function (rowId, val, rawObject, cm, rdata) {
                            var result;
                            if (prevCellVal.value == val) {
                                result = ' style="display: none" rowspanid="' + prevCellVal.cellId + '"';
                            }
                            else {
                                var cellId = this.id + '_row_' + rowId + '_' + cm.name;
                                result = ' rowspan="1" id="' + cellId + '"';
                                prevCellVal = { cellId: cellId, value: val };
                            }
                            return result;
                        }
            }, {
                name: "nama_gedung",
                title: 'Gedung',
                width: 200,
                type: "text"
            }, {
                name: "nama_ruang",
                title: 'Ruang',
                width: 200,
                type: "text"
            }, {
                name: "nama_unit_kerja_lengkap",
                title: 'Penyelenggara',
                type: "text",
                width: 200
            }, {
                name: "seksi_penyelengara",
                width: 300,
                title: 'Seksi Penyelenggara',
                type: "text"
            }, {
                name: "tanggal",
                title: 'Tanggal',
                type: "text",
                width: 100
            }, {

                name: "jam_mulai",
                title: 'Jam Mulai',
                width: 100,
                type: "text"
            }, {
                name: "jam_selesai",
                title: 'Jam Selesai',
                width: 100,
                type: "text"
            }, {
                name: "sifat_acara",
                title: 'Sifat Acara',
                width: 100,
                type: "select",
                type: "text"
                    // items: [
                    //      { sifat_acara: "",},
                    //      { sifat_acara: "Penting"},
                    //      { sifat_acara: "Rahasia"},
                    //      { sifat_acara: "Biasa"},
                    // ],
                    // valueField: "sifat_acara",

                // textField: "sifat_acara"
            
            }
            // ,{ type: "control" }

            ],
         gridview: true,
    viewrecords: true,
    // height: '100%',
    caption: 'Grid with rowSpan attributes',
    beforeSelectRow: function () {
        return false;
    },
   gridComplete: function () {
                var grid = this;
                $('td[rowspan="1"]', grid).each(function () {
                    var spans = $('td[rowspanid="' + this.id + '"]', grid).length + 1;
                    if (spans > 1) {
                        $(this).attr('rowspan', spans);
                    }
                });
            },
// });
        // before controller.updateItem, simpan item sebelum edit terjadi
        onItemUpdating: function(args) {
            MyApp.$me.previousItem = args.previousItem;
        }

    }); // EndOf inisialisasi jsGrid



    $('#close').on('click', function() {
        $('#myModal').modal('hide');
    });
    $('#close1').on('click', function() {
        $('#myModalAdd').modal('hide');
    });
    $('#close_sub').on('click', function() {
        $('#mySubModal').modal('hide');
    });



    var params = {
        option: 'PUBLIC',
        action: 'gedungList'
    }
    MyApp.ajax(params).done(function(resp) {
        if (resp.success) {
            MyApp.$me.listInstansi = resp.result;
            // build option untuk combo modules
            var cbMaster = $('.cb-gedung');
            // clear combo modules dulu
            cbMaster.html('');
            cbMaster.append('<option value="">--Pilih Data--</option>');
            var data = resp.result;
            for (var i = 0; i < data.length; i++) {
                cbMaster.append('<option value="' + data[i].id_gedung + '">' +
                    data[i].nama_gedung + '</option>');
            }
        }
    });

    $('.cb-gedung').on("change", function() {
    var params = {
        option: 'PUBLIC',
        action: 'ruangList',
        id_gedung: $('.cb-gedung').val(),
    }
            // kedepan fungsi ini dimasukkan ke data module, sebagai master
            MyApp.ajax(params).done(function(resp) {
                if (resp.success) {
                    MyApp.$me.listInstansi = resp.result;
                // build option untuk combo modules
                var cbMaster = $('.cb-ruang');
                // clear combo modules dulu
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

    var params = {
        option: 'PUBLIC',
        action: 'ruang2List',
    }
        // kedepan fungsi ini dimasukkan ke data module, sebagai master
        MyApp.ajax(params).done(function(resp) {
            if (resp.success) {
                MyApp.$me.listInstansi = resp.result;
            // build option untuk combo modules
            var cbMaster = $('.cb-ruang2');
            // clear combo modules dulu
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

        MyApp.$me('.search-module').on('input', function(e) {
        // loop semua row di tabel modules
        var key = this.value;
        MyApp.$me('.table-acara tbody tr').each(function(index) {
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


        $('#btnTampil').on("click", function() {


            id_ruang = $('.cb-ruang2').val();
            MyApp.module.tableAcara.jsGrid("loadData");
        // console.log(id_ruang);

    });

        MyApp.$me('.search-action').on('input', function(e) {
        // loop semua row di tabel modules
        var key = this.value;
        if (key != '') {
            MyApp.$me('.table-acara tbody tr').each(function(index) {
                if (key.length < 3) {
                    //  $(this).show();
                } else {
                    //debugger;
                    if ($(this).text().toLowerCase().indexOf(key) === -1) {
                        $(this).hide();
                    } else {
                        $(this).show();
                    }
                }
            })
        } else {
            //cek2 = '1';
            id_ruang = $('.cb-ruang').val();
            MyApp.module.tableAcara.jsGrid("loadData");
        }
    });

        $(document).on("click", ".btn-add", function(e) {
            e.preventDefault();
            $('#mySubModal').modal();
        });

    // modal input acara
    $('#add_data').on('click', function() {
        document.getElementById("save").disabled = true;
        document.getElementById("validasi").disabled = false;
        cek = '1';
        $('#myModal').modal();
        $('#form-search').trigger("reset");
        $('#acara-first').trigger("click");
        $(".id_acara").val('');
        $(".jam_mulai0").val('');
        $(".perulangan").val('0');
        $(".id_acara").hide();
        $('.table-undangan').jsGrid("loadData");
        $('.jadwal').empty();
        $("#addjadwal").show();
        $('.table-undangan').hide();
        $('.iacara').hide();
        $('.close2').hide();
        $(".timepicker").timepicker({
            minuteStep: 15,
            showInputs: false,
            use24hours: true,
            format: 'HH:mm',
            // defaultTime: '00:00',
            template: 'dropdown',
            showMeridian: false
        }).on('show.timepicker', function(e) {
            setTimeout(function() {
                $('.bootstrap-timepicker-widget').removeClass('timepicker-orient-bottom');
                $('.bootstrap-timepicker-widget').addClass('timepicker-orient-top');
                $('.bootstrap-timepicker-widget').css({top: '402px'});
            }, 1);
        });
    });

    // $("#jam_mulai0").on('focus', function(){
    //     var today = new Date();
    //     var h = today.getHours();
    //     var m = today.getMinutes();
    //     var s = today.getSeconds();
    //     var time = h+':'+m;
    //     // console.log(time);
    //     if($(this).val() == ''){
    //         $(this).val(time);
    //     }
        
    // });

    var datastring = $('#form-search').serializeArray();
    // console.log(datastring);
    $('#save').on("click", function() {
        var nama_acara = $('#nama_acara').val();
        var user = $('#user').val();
        var penyelenggara = $('#cb-instansi').val();
        var tgl = $('#tanggal0').val();
        console.log(tgl);
        var jam_mulai = $('#jam_mulai0').val();
        var jam_selesai = $('#jam_selesai0').val();
        var id_ruang = $('#cb-ruang').val();
        var id_gedung = $('#cb-gedung').val();
        var sifat_acara = $('#sifat_acara').val();
        var seksi_penyelengara = $('#seksi_penyelengara').val();

        var x = jam_mulai.split(":");
        var y = jam_selesai.split(":");
        var d = new Date(1111, 01, 01, x[0], x[1], 00, 00);
        var e = new Date(1111, 01, 01, y[0], y[1], 00, 00);
         
        // if (($('#nama_acara').val() != '') && ($('#cb-instansi').val() !='')){
            // debugger;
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
        }else{
        var datastring = $('#form-search').serializeArray();
        var params = {
            option: 'save',
            action: 'data',
            flag: cek,
            data: datastring,
        }
        // console.log(datastring);

        MyApp.ajax(params).done(function(resp) {
            if(resp.success){
                MyApp.module.tableAcara.jsGrid("loadData");
                alert(resp.msg);
                $('.table-undangan').jsGrid("loadData");
                // $('#judul').empty();

                if(cek=='1'){
                    var params = {
                        option: 'PUBLIC',
                        action: 'list',  
                        start: '',
                        limit:'',
                        id_ruang: '',
                    }
                    MyApp.ajax(params).done(function(resp) {
                        var acara = resp.result[0].id_acara;
                        var judul = resp.result[0].nama_acara;
                    // console.log(judul);
                    $('.id_acara').val(acara);
                    var jdl = "Nama Acara : "+ judul;
                    $('#judul').text(jdl);
                    // $('.table-undangan').show();
                    
                });
                }
                $('.table-undangan').show();
                $('.iacara').show();
                $('.close2').show();
                var $active = $('.wizard .nav-tabs li.active');
                // $active.next().removeClass('disabled');
                // nextTab($active);
                alert(resp.msg);
            } else {
                alert(resp.msg);
                $('#first').find('span').trigger('click'); 
            }             
        })

        }

    });

    //validasi
    $('#validasi').on("click", function() {
        var nama_acara = $('#nama_acara').val();
        var user = $('#user').val();
        var penyelenggara = $('#cb-instansi').val();
        var tgl = $('#tanggal0').val();
        console.log(tgl);
        var jam_mulai = $('#jam_mulai0').val();
        var jam_selesai = $('#jam_selesai0').val();
        var id_ruang = $('#cb-ruang').val();
        var id_gedung = $('#cb-gedung').val();
        var sifat_acara = $('#sifat_acara').val();
        var seksi_penyelengara = $('#seksi_penyelengara').val();

        var x = jam_mulai.split(":");
        var y = jam_selesai.split(":");
        var d = new Date(1111, 01, 01, x[0], x[1], 00, 00);
        var e = new Date(1111, 01, 01, y[0], y[1], 00, 00);
         
        // if (($('#nama_acara').val() != '') && ($('#cb-instansi').val() !='')){
            // debugger;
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
        }else{
        var datastring = $('#form-search').serializeArray();
        var params = {
            option: 'PUBLIC',
            action: 'validasi',
            flag: cek,
            data: datastring,
        }
        // console.log(datastring);

        MyApp.ajax(params).done(function(resp) {
            if(resp.success){
                alert(resp.msg);
                document.getElementById("save").disabled = false;
                document.getElementById("validasi").disabled = true;
            } else {
                alert(resp.msg);
                // $('#first').find('span').trigger('click'); 
            }             
        })
        }
    });

    //undangan modal
    $('#add_peserta').on('click', function() {
        cek = '1';
        $('#mySubModal').modal();
        $('#form-search').trigger("reset");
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

    //undangan modal end

    //undangan
    // var item.id_acara = '';
    $('.table-undangan').jsGrid({
        width: '100%',
        height: 350,
        inserting: false,
        editing: true,
        sorting: true,
        // paging: true,
        autoload: true,
        deleteConfirm: "Yakin akan menghapus data yg dipilih?",
        invalidMessage: "Ada data yang tidak valid!",
        // noDataContent: "Klik Daftar Acara diatas untuk menampilkan daftar peserta undangan",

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
                    // console.log(params)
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
            },
            // { name: "id_undangan", type: "text", title:"Undangan", width: 200, editing: false, inserting:false }, 
            {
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
            }
            ],
        // before controller.updateItem, simpan item sebelum edit terjadi
        onItemUpdating: function(args) {
            MyApp.$me.previousItemAction = args.previousItem;
        }
    });

    $('.peserta').on('input', function(e) {
        // loop semua row di tabel modules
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

    var params = {
        option: 'PUBLIC',
        action: 'instansiList'
    }
        // console.log(params);
        // kedepan fungsi ini dimasukkan ke data module, sebagai master
    MyApp.ajax(params).done(function(resp) {
            if (resp.success) {
                MyApp.$me.instansiList = resp.result;
            // build option untuk combo modules
            var cbMaster = $('.cb-instansi');
            // clear combo modules dulu
            cbMaster.html('');
            cbMaster.append('<option value="">--Pilih Data--</option>');
            var data = resp.result;
            for (var i = 0; i < data.length; i++) {
                cbMaster.append('<option value="' + data[i].kode_unit_kerja + '">' + data[i].kode_unit_kerja + ' - ' +
                    data[i].nama_unit_kerja_lengkap + '</option>');
            }
        }
    });



    var iterasi = 1;
    var ulang = 2;
    $('#appendex').on("click", function(e) {
        e.preventDefault();
        $(".jadwal").trigger("reset");

        // $("#yes").append('<div class="col-md-12"><div class="col-md-3"><label  class="control-label">Tanggal Awal</label><div class="input-group"><input class="form-control datepicker" type="text" id="tanggal" name="tanggal" data-date-format="yyyy-mm-dd"><span class="input-group-addon"><i class="fa fa-calendar"></i></span></div></div><div class="col-md-3"><label class="control-label">Waktu Mulai</label><div class="input-group"><input class="form-control clockpicker"  type="text" id="jam_mulai" name="jam_mulai" placeholder="Select time"><span class="input-group-addon"><i class="fa fa-clock-o"></i></span></div></div><div class="col-md-3"><label class="control-label">Waktu Selesai</label><div class="input-group"><input class="form-control clockpicker"  type="text" id="jam_selesai" name="jam_selesai" placeholder="Select time"><span class="input-group-addon"><i class="fa fa-clock-o"></i></span></div></div></div>');
        $(".jadwal").append('<div class="col-md-12">'+
            '<div class="col-md-3">'+
            '<label  class="control-label">Tanggal</label>'+
            '<div class="input-group">'+
            '<input class="form-control datepicker" type="text" id="tanggal'+iterasi+'" name="tanggal'+iterasi+'" data-date-format="yyyy-mm-dd"  >'+
            '<span class="input-group-addon"><i class="fa fa-calendar"></i></span>'+
            '</div>'+
            '</div>'+
            '<div class="col-md-3">'+
            '<label class="control-label">Waktu Mulai</label>'+
            '<div class="input-group">'+
            '<input class="form-control timepicker"  type="text" id="jam_mulai'+iterasi+'" name="jam_mulai'+iterasi+'" placeholder="Select time">'+
            '<span class="input-group-addon"><i class="fa fa-clock-o"></i></span>'+
            '</div>'+
            '</div>'+
            '<div class="col-md-3">'+
            '<label class="control-label">Waktu Selesai</label>'+
            '<div class="input-group">'+
            '<input class="form-control timepicker"  type="text" id="jam_selesai'+iterasi+'" name="jam_selesai'+iterasi+'" placeholder="Select time">'+
            '<span class="input-group-addon"><i class="fa fa-clock-o"></i></span>'+
            '</div>'+
            '</div>'+
            '</div>');
        iterasi++;
        $(".perulangan").val(ulang);
        ulang++;
        $(".datepicker").datepicker();
        $(".timepicker").timepicker({
            showInputs: false,
            use24hours: true,
            format: 'HH:mm',
            showMeridian: false
        }).val('');
    
    });



    // simulasi loading... hide setelah 500ms
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);

})();

//# sourceURL=MDInstansi.js