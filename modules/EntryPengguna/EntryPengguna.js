// Script ini akan dijalankan setelah template utama *.html selesai di load
(function() {
    MyApp.renderMainTpl();
    MyApp.loadModuleCss();
    MyApp.$me.userparams;
    //Date range picker
    $('.tgl').datepicker({
        dateFormat: 'yy-mm-dd'
    });


    var datastring = $('#form-search').serializeArray();
    var params = {
            option: 'PUBLIC',
            action: 'groupList'
        }
        // kedepan fungsi ini dimasukkan ke data module, sebagai master
    MyApp.ajax(params).done(function(resp) {
        if (resp.success) {
            var cbMaster = $('.cb-group');
            // clear combo modules dulu
            cbMaster.html('');
            cbMaster.append('<option value="0">--Pilih Group--</option>');
            var data = resp.result;
            for (var i = 0; i < data.length; i++) {
                cbMaster.append('<option value="' + data[i].group_id + '">' +
                    data[i].description + '</option>');
            }



        }
    });


    
    // Variabel untuk tracking validasi
    var isUsernameValid = true;
    var isPasswordValid = false;
    var isPasswordComplex = false;

    // Fungsi untuk validasi kompleksitas password
    function validatePasswordComplexity(password) {
        if (password.length < 8) {
            return { valid: false, message: 'Password minimal 8 karakter' };
        }
        if (!/[A-Z]/.test(password)) {
            return { valid: false, message: 'Password harus mengandung huruf kapital' };
        }
        if (!/[0-9]/.test(password)) {
            return { valid: false, message: 'Password harus mengandung angka' };
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            return { valid: false, message: 'Password harus mengandung simbol (!@#$%^&* dll)' };
        }
        return { valid: true, message: 'Password memenuhi persyaratan' };
    }

    // Fungsi update status tombol simpan
    function updateSaveButton() {
        var $saveBtn = $('.save-pengguna');
        var isEditMode = $('#user_id').val() != '';
        
        if (isEditMode) {
            // Mode edit hanya cek password jika diisi
            var passwordFilled = $('#f_password').val() != '' || $('#f_password2').val() != '';
            if (passwordFilled && (!isPasswordValid || !isPasswordComplex)) {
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
        } else {
            // Mode tambah baru cek username, password, dan kompleksitas
            if (!isUsernameValid || !isPasswordValid || !isPasswordComplex) {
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

    // Check username apakah sudah digunakan
    var usernameTimeout;
    $('#f_username').on('keyup', function() {
        var username = $(this).val().trim();
        var $usernameMsg = $('#username-message');
        if ($('#user_id').val() != '') {
            isUsernameValid = true;
            $usernameMsg.html('');
            updateSaveButton();
            return;
        }
        
        if (username == '') {
            $usernameMsg.html('');
            isUsernameValid = false;
            updateSaveButton();
            return;
        }
        
        clearTimeout(usernameTimeout);
        usernameTimeout = setTimeout(function() {
            var params = {
                option: 'PUBLIC',
                action: 'checkUsername',
                username: username
            };
            
            MyApp.ajax(params).done(function(resp) {
                if (resp.success) {
                    if (resp.exists) {
                        $usernameMsg.html('Username Telah Digunakan').css('color', 'red');
                        isUsernameValid = false;
                    } else {
                        $usernameMsg.html('Username Tersedia').css('color', 'green');
                        isUsernameValid = true;
                    }
                    updateSaveButton();
                }
            });
        }, 500);
    });

    //check password sama dan kompleksitas
    $('#f_password, #f_password2').on('keyup', function () {
        var pass1 = $('#f_password').val();
        var pass2 = $('#f_password2').val();
        var $msg = $('#message');
        var $complexMsg = $('#password-complexity');
        
        // Jika kedua password kosong dan mode edit, skip validasi
        if (pass1 == '' && pass2 == '' && $('#user_id').val() != '') {
            $msg.html('');
            $complexMsg.html('');
            isPasswordValid = true;
            isPasswordComplex = true;
            updateSaveButton();
            return;
        }
        
        // Cek kompleksitas password pertama
        if (pass1 != '') {
            var complexityCheck = validatePasswordComplexity(pass1);
            if (!complexityCheck.valid) {
                $complexMsg.html(complexityCheck.message).css('color', 'red');
                isPasswordComplex = false;
            } else {
                $complexMsg.html(complexityCheck.message).css('color', 'green');
                isPasswordComplex = true;
            }
        } else {
            $complexMsg.html('');
            isPasswordComplex = false;
        }
        
        // Cek kesamaan password
        if (pass1 == '' && pass2 == '') {
            $msg.html('');
            isPasswordValid = false;
        } else if (pass1 == pass2) {
            $msg.html('Password Sama').css('color', 'green');
            isPasswordValid = true;
        } else {
            $msg.html('Password Tidak Sama').css('color', 'red');
            isPasswordValid = false;
        }
        
        updateSaveButton();
    });

    /* Digunakan untuk update data pengguna */
    // if (MyApp.module.data) {
    //     $('.user_id').val(MyApp.module.data);
    //     if (MyApp.module.data) {
    //         //var unit = $('#form-kasus').serializeArray();

    //         var params = {
    //             option: 'PUBLIC',
    //             action: 'dataList',
    //             user_id: MyApp.module.data
    //         }
    //         MyApp.ajax(params).done(function(resp) {
    //             if (resp.success) {
    //                 if (resp.result.PenggunaDS[0]) {
    //                     MyApp.setFormValues('#form-pengguna', resp.result.PenggunaDS[0]);
    //                     console.log(resp.result.PenggunaDS[0])
    //                 }
    //             }
    //         })
    //     }
    // }




    if (MyApp.module.data) {
            MyApp.$me.userparams=MyApp.module.data;
        var x=MyApp.module.data;
        
        $("#f_username").val(x.username);
        $("#f_username").prop('readonly',true);        
        $("#user_id").val(x.user_id);
        $("#f_nama").val(x.nama);
        $("#f_email").val(x.email);
        
        if(x.active==1){$("#f_aktif").prop('checked',true);}
        if(x.isadmin==1){$("#f_admin").prop('checked',true);}
        
        $("#param02").val(x.param02);
        $("#param03").val(x.param03);
        $("#param04").val(x.param04);
        $("#param05").val(x.param05);
        $("#param06").val(x.param06);
        $("#param07").val(x.param07);
        $("#param08").val(x.param08);
        $("#param09").val(x.param09);
        $("#param10").val(x.param10);
        setTimeout(function() {
            $("#group_id").val(x.group_id);
            if(x.param01!='')
            $("#param01").val(x.param01);
        }, 1000);
        
        // Set validasi awal untuk mode edit
        isUsernameValid = true; 
        isPasswordValid = true;
        isPasswordComplex = true;
        updateSaveButton(); 
        
        console.log(x);
        
    } else {
        isPasswordValid = false;
        isPasswordComplex = false;
        updateSaveButton();
    }

    // Inisialisasi jQuery Validate untuk form
    var validator = $("#form-pengguna").validate({
        rules: {
            f_username: 'required',
            f_password: {
                required: function() {
                    return $('#user_id').val() == '';
                }
            },
            f_password2: {
                required: function() {
                    return $('#user_id').val() == '';
                }
            },
            f_nama: 'required',
            f_email: {
                required: true,
                email: true
            }
        },
        // Pesan error validasi
        messages: {
            f_username: 'Silahkan Isi Username',
            f_password: 'Silahkan Isi Password',
            f_password2: 'Silahkan Ulangi Password',
            f_nama: 'Silahkan Isi Nama Lengkap',
            f_email: {
                required: 'Silahkan Isi Email',
                email: 'Format Email Tidak Valid'
            }
        },
        errorPlacement: function(error, element) {
            // Tampilkan error di bawah input field
            error.insertAfter(element);
        },
        highlight: function(element) {
            $(element).addClass('error-input');
        },
        unhighlight: function(element) {
            $(element).removeClass('error-input');
        }
    });


    (function(){
        var saving = false;
        // Menggunakan .off('click') untuk memastikan tidak ada event ganda jika file di-reload
        $(".save-pengguna").off('click').on("click", function(e) {
            // Cek tombol dalam kondisi disabled
            if ($(this).prop('disabled')) {
                console.warn('Tombol simpan disabled - validasi gagal');
                e.preventDefault();
                e.stopPropagation();
                return false;
            }
            
            // Validasi dengan jQuery Validate
            if (!$('#form-pengguna').valid()) {
                alert('Mohon lengkapi semua field yang wajib diisi!');
                return false;
            }
            
            // Validasi Manual
            var isEditMode = $('#user_id').val() != '';
            if (!isEditMode) {
                if (!isUsernameValid) {
                    alert('Username sudah digunakan! Silakan gunakan username lain.');
                    return false;
                }
                if (!isPasswordValid) {
                    alert('Password tidak sama atau belum diisi!');
                    return false;
                }
                if (!isPasswordComplex) {
                    alert('Password tidak memenuhi persyaratan kompleksitas!\n\nPassword harus:\n- Minimal 8 karakter\n- Mengandung huruf kapital\n- Mengandung angka\n- Mengandung simbol (!@#$%^&* dll)');
                    return false;
                }
            } else {
                var passwordFilled = $('#f_password').val() != '' || $('#f_password2').val() != '';
                if (passwordFilled && !isPasswordValid) {
                    alert('Password tidak sama!');
                    return false;
                }
                if (passwordFilled && !isPasswordComplex) {
                    alert('Password tidak memenuhi persyaratan kompleksitas!\n\nPassword harus:\n- Minimal 8 karakter\n- Mengandung huruf kapital\n- Mengandung angka\n- Mengandung simbol (!@#$%^&* dll)');
                    return false;
                }
            }
            
            if (saving) {
                console.warn('Save in progress — duplicate click ignored');
                return false;
            }
            saving = true;
            var $btn = $(this);
            $btn.prop('disabled', true);
            console.log('Save clicked - validasi berhasil');
            
            var datastring = $('.form-insert').serializeArray();
            var params = {
                option: 'save',
                action: 'data',
                data: datastring,
            }

            MyApp.ajax(params).done(function(resp) {
                if (resp.success) {
                    alert(resp.msg);
                    MyApp.openModule('daftar-pengguna', null);
                }
            }).fail(function(err){
                console.error('Save request failed', err);
            }).always(function(){
                saving = false;
                // Kembalikan status tombol sesuai validasi
                updateSaveButton();
            });
        });
    })();
        // simulasi loading... hide setelah 500ms
    setTimeout(function() {
        MyApp.$me('.overlay').hide();
    }, 500);
})();

//# sourceURL=EntryPengguna.js