use tauri::WebviewWindow;
use webkit2gtk::glib::prelude::Cast;
use webkit2gtk::{
    PermissionRequest, PermissionRequestExt, SettingsExt, UserMediaPermissionRequest,
    UserMediaPermissionRequestExt, WebViewExt,
};

/// O WebKitGTK vem sem captura de mídia e nega o pedido de permissão por padrão.
/// Libera somente o microfone; câmera e demais permissões seguem negadas.
pub fn enable_microphone(window: &WebviewWindow) -> tauri::Result<()> {
    window.with_webview(|webview| {
        let view = webview.inner();
        if let Some(settings) = WebViewExt::settings(&view) {
            settings.set_enable_media_stream(true);
        }
        view.connect_permission_request(|_, request| allow_audio_only(request));
    })
}

fn allow_audio_only(request: &PermissionRequest) -> bool {
    let Some(media) = request.downcast_ref::<UserMediaPermissionRequest>() else {
        return false;
    };
    if !media.is_for_audio_device() || media.is_for_video_device() {
        return false;
    }
    request.allow();
    true
}
