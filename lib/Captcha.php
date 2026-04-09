<?php
define('CAPTCHA_SESSION_VAR', 'CAPTCHA');
define('CAPTCHA_SESSION_VAR_CEK', 'CAPTCHA_CEK');
define('CAPTCHA_SESSION_TEXT', 'CAPTCHA_TEXT');

/**
 * // Display captcha
 * echo Captcha::html(); // you could pass text and background color
 * // => <img src="..." />
 *
 * // Perform verification
 * Captcha::check($_GET['captcha']); // return true if the test string is the same as the last Captcha generated
 */
class Captcha
{
    static public function reset($k = NULL)
    {
        $_SESSION[CAPTCHA_SESSION_VAR] = NULL;
    }

    static public function reset_cek($k = NULL)
    {
        $_SESSION[CAPTCHA_SESSION_VAR_CEK] = NULL;
        $_SESSION[CAPTCHA_SESSION_TEXT] = NULL;
    }

    static public function html($color = '#333', $bg = NULL)
    {
        // on génère un code
        // Always regenerate on display
        $_SESSION[CAPTCHA_SESSION_VAR] = rand(1000, 9999);

        // ***********************************************
        // ***********************************************
        // ***********************************************
        $_img = imagecreatetruecolor(100, 25);
        imagealphablending($_img, false);
        imagesavealpha($_img, true);

        if ($bg === NULL) // si aucun fond on exploite la transparence du PNG
        {
            $bg = imagecolorallocatealpha($_img, 0, 0, 0, 127);
            imagecolortransparent($_img, $bg);
        } else // sinon on remplira de la couleur demandé
        {
            $bg = self::RGB($bgcolor);
            $bg = imagecolorallocatealpha($_img, $bg[0], $bg[1], $bg[2], 0); // couleur d'arrière plan
        }
        imagefill($_img, 0, 0, $bg);

        // on prépare ensuite la couleur du texte et des traits
        $color = self::RGB($color);
        $color = imagecolorallocatealpha($_img, $color[0], $color[1], $color[2], 0); // Couleur des chiffres

        imagestring($_img, 50, 18, 3, $_SESSION[CAPTCHA_SESSION_VAR], $color);
        imageline($_img, 10, 8, 87, 8, $color);
//		imageline($_img, 13, 12, 90, 12, $color);
        ob_start();
        imagepng($_img);
        $img64 = base64_encode(ob_get_clean());
        return '<img style="height:35px;" src="data:image/png;base64,' . $img64 . '" />';
    }

    static public function html_math($color = '#333', $bg = NULL)
    {
        // on génère un code
        // Always regenerate on display
        $numb2 = rand(1, 9);
        $numb1 = rand(1, 9);
        $_SESSION[CAPTCHA_SESSION_VAR_CEK] = ($numb1 + $numb2);
        $_SESSION[CAPTCHA_SESSION_TEXT] = "$numb1+$numb2"; 
        
        $text_to_display = $_SESSION[CAPTCHA_SESSION_TEXT];


        // ***********************************************
        // ***********************************************
        // ***********************************************
        $_img = imagecreatetruecolor(55, 25); // Made slightly wider standard 50->55
        imagealphablending($_img, false);
        imagesavealpha($_img, true);

        if ($bg === NULL) // si aucun fond on exploite la transparence du PNG
        {
            $bg = imagecolorallocatealpha($_img, 0, 0, 0, 127);
            imagecolortransparent($_img, $bg);
        } else // sinon on remplira de la couleur demandé
        {
            $bg = self::RGB($bgcolor);
            $bg = imagecolorallocatealpha($_img, $bg[0], $bg[1], $bg[2], 0); // couleur d'arrière plan
        }
        imagefill($_img, 0, 0, $bg);

        // on prépare ensuite la couleur du texte et des traits
        $color = self::RGB($color);
        $color = imagecolorallocatealpha($_img, $color[0], $color[1], $color[2], 0); // Couleur des chiffres

        imagestring($_img, 50, 10, 3, $text_to_display, $color);
        imageline($_img, 10, 8, 87, 8, $color);
//		imageline($_img, 13, 12, 90, 12, $color);
        ob_start();
        imagepng($_img);
        $img64 = base64_encode(ob_get_clean());
        return '<img style="height:35px;" src="data:image/png;base64,' . $img64 . '" />';
    }

    static public function check($str)
    {
        // Cek Math Captcha dulu
        if (!empty($_SESSION[CAPTCHA_SESSION_VAR_CEK])) {
            return $str == $_SESSION[CAPTCHA_SESSION_VAR_CEK];
        }
        // Fallback ke Standard Captcha
        return !empty($_SESSION[CAPTCHA_SESSION_VAR]) && $str == $_SESSION[CAPTCHA_SESSION_VAR];
    }

    static public function RGB($rgb)
    {
        if (is_string($rgb)) {
            $rgb = str_replace('#', '', $rgb); // #123 => 123

            if (strlen($rgb) === 3) // 123 => 112233
                $rgb = preg_replace('/^(.)(.)(.)$/', '\\1\\1\\2\\2\\3\\3', $rgb);

            $r = hexdec(substr($rgb, 0, 2));
            $g = hexdec(substr($rgb, 2, 2));
            $b = hexdec(substr($rgb, 4, 2));
        } else {
            list($r, $g, $b) = $rgb;
            if ($g == NULL || $b == NULL) {
                $r = $g = $b = $rgb;
            }
        }
        return array($r, $g, $b);
    }
}

?>