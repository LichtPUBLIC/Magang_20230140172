<?php

class CodeModule extends Database {

    function __construct() {
        parent::__construct();
    }

    public function module_list() {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = 'SELECT * FROM modules Limit 40';
        echo $this->dbFwSelectAndReturnAll($sql, $params);
    }

    public function action_list() {
        $params = isset($_GET) ? $_GET : $_POST;
        $sql = 'SELECT * FROM actions WHERE module_id=:par1';
        echo $this->dbFwSelectAndReturnAll($sql, $params);
    }
    public function insert_module() {
        $params = isset($_GET) ? $_GET : $_POST;
        if($params["data"]["onmenu"]=="true"){
            $params["data"]["onmenu"]=1;
        }
        if($params["data"]["active"]=="true"){
            $params["data"]["active"]=1;
        }
        $sql = "INSERT INTO modules(module_id,module,name,description,menu,iconcls,icon,active,onmenu) 
            VALUES(:module_id,:module,:name,:description,:menu,:iconcls,:icon,:active,:onmenu)";
        //echo $this->debugSql($sql,$params["data"]);
        //print_r($params["data"]["onmenu"]);exit();
        echo $this->dbDataExecute($sql,$params["data"]);
    }

    public function insert_action() {
        $params = isset($_GET) ? $_GET : $_POST;
        if($params["data"]["log"]=="true"){
            $params["data"]["log"]=1;
        }else{
            $params["data"]["log"]=0;
        }
        $sql = "INSERT INTO actions(module_id,action_id,`option`,`action`,description,`log`) 
            VALUES(:module_id,:action_id,:option,:action,:description,:log)";
        //echo $this->debugSql($sql,$params["data"]);exit();
        //print_r($params["data"]["onmenu"]);exit();
        echo $this->dbDataExecute($sql,$params["data"]);
    }
    public function module_edit() {
        $params = isset($_GET) ? $_GET : $_POST;
        $data = isset($params["data"]) ? $params["data"] : $params;

        // jika module_id tidak ada, kembalikan error
        if (empty($data['module_id'])) {
            echo json_encode(['success' => false, 'msg' => "Parameter query ada yg kurang, yaitu: module_id"]);
            return;
        }

        // memastikan semua key ada agar binding PDO tidak error
        $defaults = [
            'module' => '', 'name' => '', 'description' => '', 'menu' => '',
            'iconcls' => '', 'icon' => '', 'active' => 0, 'onmenu' => 0
        ];
        foreach ($defaults as $k => $v) {
            if (!isset($data[$k])) $data[$k] = $v;
        }

        // Normalisasi nilai boolean yang datang dari UI ("true"/"false" atau 1/0)
        $data['active'] = ($data['active'] === "true" || $data['active'] === true || $data['active'] == 1) ? 1 : 0;
        $data['onmenu'] = ($data['onmenu'] === "true" || $data['onmenu'] === true || $data['onmenu'] == 1) ? 1 : 0;

        $sql = "UPDATE modules SET module=:module, name=:name, description=:description, menu=:menu, iconcls=:iconcls, icon=:icon, active=:active, onmenu=:onmenu
            WHERE module_id=:module_id";
        echo $this->dbDataExecute($sql, $data);
    }

    public function action_edit() {
        // Method ini untuk LOAD/open form edit 
        echo json_encode(['success' => true]);
    }

    public function action_update() {
        // Method ini untuk SIMPAN hasil edit
        $params = isset($_GET) ? $_GET : $_POST;
        $data = isset($params["data"]) ? $params["data"] : $params;
        
        // normalize log field
        if(isset($data["log"])){
            if($data["log"]=="true" || $data["log"]===true || $data["log"]==1){
                $data["log"]=1;
            }else{
                $data["log"]=0;
            }
        }else{
            $data["log"]=0;
        }

        // Jika ada old_action_id, berarti action_id diubah
        $whereActionId = isset($data['old_action_id']) ? $data['old_action_id'] : $data['action_id'];
        
        $sql = "UPDATE actions SET action_id=:action_id, `option`=:option, `action`=:action, description=:description, `log`=:log
            WHERE module_id=:module_id AND action_id=:whereActionId";
        
        // Binding manual untuk whereActionId
        $data['whereActionId'] = $whereActionId;

        echo $this->dbDataExecute($sql,$data);
    }

    public function module_delete() {
        $params = isset($_GET) ? $_GET : $_POST;
        $data = isset($params["data"]) ? $params["data"] : $params;
        
        if (empty($data['module_id'])) {
            echo json_encode(['success' => false, 'msg' => "Parameter module_id diperlukan untuk hapus data"]);
            return;
        }

        $sql = "DELETE FROM modules WHERE module_id=:module_id";
        echo $this->dbDataExecute($sql, $data);
    }

    public function action_delete() {
        $params = isset($_GET) ? $_GET : $_POST;
        $data = isset($params["data"]) ? $params["data"] : $params;
        
        if (empty($data['module_id']) || empty($data['action_id'])) {
            echo json_encode(['success' => false, 'msg' => "Parameter module_id dan action_id diperlukan untuk hapus data"]);
            return;
        }

        $sql = "DELETE FROM actions WHERE module_id=:module_id AND action_id=:action_id";
        echo $this->dbDataExecute($sql, $data);
    }

}
