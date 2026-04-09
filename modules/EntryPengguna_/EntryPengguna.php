<?php

class EntryPengguna extends Database
{
    private $active_user_id = null;

    function __construct()
    {
        parent::__construct();
    }


    public function save_data()
    {
        error_reporting(1);
        $params = isset($_GET) ? $_GET : $_POST;

        // print_r($params);die;


        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        // $params['user']=$userParams[0]['user_id'];
        // $params['periode']=$userParams[0]['param01'];
        // $params['user_id']='';
        if (!empty($params)) {
            foreach ($params['data'] as $r) {
                $params[$r['name']] = $r['value'];
                // if ($r['value']=='') {
                //     $params[$r['name']]=0;
                // }
            }
        }
        // print_r($params);
        // die;
        $params['f_admin'] = empty($params['f_admin']) ? 0 : 1;
        // $params['group_id'];
        // print_r($params);exit();
        if (empty($params['user_id'])) {

            if ($params['group_id'] == 'adminopd') {
                $sqladmin = "INSERT into group_has_users (group_id,user_id) VALUES ('adminopd',:f_username)";
                $this->dbDataExecute($sqladmin, $params);
            }else if($params['group_id'] == 'kadis'){
                $sqlgroup = "INSERT into group_has_users (group_id,user_id) VALUES ('adminopd',:f_username)";
                $this->dbDataExecute($sqlgroup, $params);
                $sqlgroup = "INSERT into group_has_users (group_id,user_id) VALUES (:group_id,:f_username)";
                $this->dbDataExecute($sqlgroup, $params);
            }else{
                $sqlgroup = "INSERT into group_has_users (group_id,user_id) VALUES (:group_id,:f_username)";
                $this->dbDataExecute($sqlgroup, $params);
            }

            // $params['group_id']=$params['group_id'];            



            $params['user_id'] = $params['f_username'];

            // print_r($params);exit();
            $sql = "INSERT INTO `users`(`user_id`, `username`, `password`, `nama`,`email`,`active`, `param01`,param04,param05) VALUES (:user_id,:f_username,md5(:f_password),:f_nama,:f_email,1,:param01,:param04,:param05)";


            // echo $this->debugSql($sql,$params);exit();
            echo $this->dbDataExecute($sql, $params);

            $os = new OS;
            $kodeUnit = $os->getUserKodeUnit();
            $IDUnit = $os->getUserIDUnit();

            // print_r($kodeUnit);
            // print_r($IDUnit);
            // die;

            $sql = "INSERT INTO suratkeluar.user_has_unit ( user_id, id_unit_kerja, kode_unit_kerja ) VALUES ( :user_id, '$IDUnit', '$kodeUnit' );";
            // echo $this->debugSql($sql,$params);exit();
            $this->dbDataExecute($sql, $params);
        } else {
            // echo "ehlo";exit;

            if (!empty($params['password'])) {
                $sqlpassword = "UPDATE users set password=:password where user_id=:user_id";

                $this->dbDataExecute($sqlpassword, $params);
            }
            if (!empty($params['group_id'])) {
                $sqlgroup = "UPDATE group_has_users set group_id=:group_id where user_id=:user_id";
                $this->dbDataExecute($sqlgroup, $params);
            }
            if (empty($params['f_aktif'])) {
                $params['f_aktif'] = 0;
            }

            $sql = "UPDATE users SET
                    nama=:f_nama,
                    email=:f_email,
                    active=:f_aktif,
                    isadmin=:f_admin,
                    param01=:param01,
                    param04=:param04,
                    param05=:param05
                WHERE user_id=:user_id";



            echo $this->dbDataExecute($sql, $params);
        }
    }


    public function PUBLIC_bidangList($ret = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = "SELECT * FROM tr_bidang";
        if ($ret) {
            return $this->dbFwSelectAndReturnAll($sql, null, true);
        } else {
            echo $this->dbFwSelectAndReturnAll($sql);
        }
    }
    public function PUBLIC_groupList($ret = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = "SELECT * FROM groups WHERE group_id IN ('kadis', 'entry', 'adminopd')";
        if ($ret) {
            return $this->dbFwSelectAndReturnAll($sql, null, true);
        } else {
            echo $this->dbFwSelectAndReturnAll($sql);
        }
    }
    public function PUBLIC_providerList($ret = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = "SELECT * FROM provider_2019";
        if ($ret) {
            return $this->dbDataSelectAndReturnAll($sql, null, true);
        } else {
            echo $this->dbDataSelectAndReturnAll($sql);
        }
    }
    public function PUBLIC_sifatList($ret = false)
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $userParams = $this->getUserParams();
        $userParams = json_decode($userParams, true);
        $sql  = "SELECT * FROM tr_sifat_surat";
        if ($ret) {
            return $this->dbFwSelectAndReturnAll($sql, null, true);
        } else {
            echo $this->dbFwSelectAndReturnAll($sql);
        }
    }
    public function PUBLIC_unitkerjaList2()
    {
        $params = isset($_GET) ? $_GET : $_POST;
        $os = new Os();
        $user_id = $os->getUserLogin();
        $sql  = "SELECT kode_unit_kerja from user_has_unit where user_id='$user_id'";
        //echo $this->debugSql($sql,$params);exit();
        $kode_unit_kerja = $this->dbFwGetValue($sql, null);
        $kode_unit_kerja = substr($kode_unit_kerja, 0, 2);

        $sql  = "
                SELECT *, reff.id_unit_kerja, reff.nama_unit_kerja_lengkap AS `text`
                    FROM reff_unit_kerja reff
                    LEFT JOIN user_has_unit a
                    ON a.`id_unit_kerja`=reff.`id_unit_kerja`
                  
                    WHERE reff.kode_unit_kerja_parent LIKE '$kode_unit_kerja%'
               ";
        // echo $this->debugSql($sql,$params);exit();
        echo $this->dbFwSelectAndReturnAll($sql, $params);
    }
    public function PUBLIC_dataList()
    {
        $params = isset($_GET) ? $_GET : $_POST;

        if (is_array($params['user_id'])) {
            $usernya = $params['user_id']['user_id'];
        } else {
            $usernya = $params['user_id'];
        }

        $sql  = "SELECT 
                c.id_unit_kerja,
                reff.user_id,
                reff.username,
                reff.nama,
                reff.email,
                reff.param01,
                reff.param03,
                reff.param04,
                reff.param05,
                reff.active,
                reff.isadmin,
                b.group_id 
                FROM users reff
                LEFT JOIN group_has_users a
                ON reff.`user_id`=a.`user_id`
                LEFT JOIN groups b
                ON a.`group_id`=b.`group_id`
                LEFT JOIN user_has_unit c
                ON reff.user_id=c.user_id
                WHERE reff.`user_id`='$usernya' GROUP BY user_id";
        $pengguna = $this->dbFwSelectAndReturnAll($sql, $params, true);
        // echo $this->debugSQL($sql, $params, true);
        // die;

        $result = array();
        $result['PenggunaDS'] = $pengguna;
        echo '{"success" : true, "total":' . count($result) . ', "result":' .  json_encode($result) . '}';
    }
}
