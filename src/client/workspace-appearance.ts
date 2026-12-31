import { gateListeners, isEnabled, notifyGate } from './runtime.js'
import type { Dispose, HostAny } from './host.js'

declare global {
  interface Window {
    __dshWorkbuddyWorkspaceAppearance?: Dispose | null
  }
}

const WORKSPACE_APPEARANCE_KEY = 'dsh-workbuddy-theme:workspace-appearance'
const WORKSPACE_APPEARANCE_STORE_KEY = 'dsh-workbuddy-theme:workspace-appearance-store'
const DEFAULT_ICON = 'folder'
const DEFAULT_COLOR = "#4b6f5a"

const ICON_LABELS: Record<string, string> = {
  "folder": "文件夹",
  "cup": "杯子",
  "goblet": "高脚杯",
  "cake-3": "蛋糕",
  "game": "游戏",
  "chess": "国际象棋",
  "game-2": "游戏手柄",
  "painting": "绘画",
  "bug-2": "昆虫",
  "radar": "雷达",
  "bear-smile": "小熊",
  "ghost-4": "幽灵",
  "aliens": "外星人",
  "rocket-2": "火箭",
  "flask": "烧瓶",
}

const ICON_PATHS: Record<string, string> = {
  "folder": "<path d=\"M12.4142 5H21C21.5523 5 22 5.44772 22 6V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H10.4142L12.4142 5ZM20 11H4V19H20V11ZM20 9V7H11.5858L9.58579 5H4V9H20Z\"/>",
  "cup": "<path d=\"M16 13V5H6V13C6 14.1046 6.89543 15 8 15H14C15.1046 15 16 14.1046 16 13ZM5 3H20C21.1046 3 22 3.89543 22 5V8C22 9.10457 21.1046 10 20 10H18V13C18 15.2091 16.2091 17 14 17H8C5.79086 17 4 15.2091 4 13V4C4 3.44772 4.44772 3 5 3ZM18 5V8H20V5H18ZM2 19H20V21H2V19Z\"/>",
  "goblet": "<path d=\"M11 19V13.8889L3 5V3H21V5L13 13.8889V19H18V21H6V19H11ZM7.49073 7H16.5093L18.3093 5H5.69072L7.49073 7ZM9.29072 9L12 12.0103L14.7093 9H9.29072Z\"/>",
  "cake-3": "<path d=\"M15.5 2C17.433 2 19 3.567 19 5.5C19 5.72679 18.9784 5.94854 18.9372 6.16332L18.9223 6.22941C20.7106 6.82471 22 8.51178 22 10.5C22 12.3741 20.8544 13.9806 19.2253 14.6574L18.1393 21.1644C18.0589 21.6466 17.6417 22 17.1529 22H6.84713C6.35829 22 5.9411 21.6466 5.86073 21.1644L4.832 14.994C3.24892 14.9037 2 13.5977 2 12C2 10.6926 2.83627 9.5806 4.00306 9.16963L4 9C4 5.68629 6.68629 3 10 3C10.9212 3 11.794 3.20761 12.574 3.5786C13.1984 2.62849 14.2758 2 15.5 2ZM9 15H6.86L7.694 20H9V15ZM13 15H11V20H13V15ZM17.139 15H15V20H16.305L17.139 15ZM10 5C7.8578 5 6.10892 6.68397 6.0046 8.76748L5.99967 8.96394L6.00273 9.13357C6.0173 9.94127 5.54534 10.6726 4.8166 10.9967L4.6675 11.056C4.27121 11.1956 4 11.5722 4 12C4 12.5523 4.44772 13 5 13H17.5C18.8807 13 20 11.8807 20 10.5C20 9.11929 18.8807 8 17.5 8C17.1643 8 16.8417 8.06519 16.5442 8.18959L16.3688 8.27129C15.4021 8.76932 14.2253 8.40165 13.7059 7.46716L13.6362 7.32984C12.9876 5.92108 11.5778 5 10 5ZM15.5 4C14.9536 4 14.4755 4.29211 14.2132 4.72868C14.7264 5.2345 15.1481 5.83144 15.4529 6.49336C15.8966 6.26481 16.3838 6.10867 16.8988 6.03984C16.9645 5.87263 17 5.69046 17 5.5C17 4.67157 16.3284 4 15.5 4Z\"/>",
  "game": "<path d=\"M12 2C15.1215 2 17.9089 3.43021 19.7428 5.67108L13.4142 12L19.7428 18.3289C17.9089 20.5698 15.1215 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C13.7232 20 15.3548 19.4531 16.6974 18.4774L16.905 18.32L10.5859 12L16.905 5.679L16.6974 5.52261C15.4338 4.60431 13.9142 4.06583 12.3031 4.00565L12 4ZM12 5C12.8284 5 13.5 5.67157 13.5 6.5C13.5 7.32843 12.8284 8 12 8C11.1716 8 10.5 7.32843 10.5 6.5C10.5 5.67157 11.1716 5 12 5Z\"/>",
  "chess": "<path d=\"M15.5 0.287109C14.8092 0.573189 14.1414 0.903497 13.5 1.2745C8.41874 4.21385 5.00007 9.70768 5 16H4V20H3V22H20V20H19V16H17.8079C17.6579 15.3163 17.4132 14.7012 17.0489 14.1496C16.4823 13.2917 15.6268 12.5877 14.3897 12.019C14.2591 11.959 14.1273 11.902 13.9945 11.8473C13.8804 11.8004 13.8483 11.6519 13.9355 11.5647C13.9898 11.5104 14.0574 11.5117 14.1267 11.5255L15.8799 11.8762L18.2932 12.3589C18.7153 12.4433 19.144 12.2481 19.3576 11.8744L20.6527 9.60794C20.8612 9.24304 20.8193 8.7867 20.5479 8.46586L15.5 2.5V0.287109ZM17 20H6V18.0002H17V20ZM7 16C7.00007 10.7793 9.66759 6.17842 13.7185 3.49105L18.569 9.2234L17.9787 10.2563L14.4816 9.55692C13.7702 9.41464 13.0347 9.63724 12.5216 10.1502C11.3888 11.2825 11.8463 13.127 13.2345 13.6972C14.4814 14.2095 15.094 14.7791 15.4356 15.3394C15.5531 15.532 15.6544 15.7496 15.7375 16H7ZM14 8C14.5523 8 15 7.55228 15 7C15 6.44772 14.5523 6 14 6C13.4477 6 13 6.44772 13 7C13 7.55228 13.4477 8 14 8Z\"/>",
  "game-2": "<path d=\"M7 4H9V6H15V4H17V2H19V6H17V8H19V10H23V16H21V12H20V18H17V20H19V22H15V18H9V22H5V20H7V18H4V12H3V16H1V10H5V8H7V6H5V2H7V4ZM9 10H7V12H6V16H18V12H17V10H15V8H9V10ZM11 14H9V11H11V14ZM15 14H13V11H15V14Z\"/>",
  "painting": "<path d=\"M15.5257 3.52562C16.8925 2.15878 19.1081 2.15878 20.475 3.52562C21.8415 4.89249 21.8417 7.10812 20.475 8.47487L20.3041 8.64675C20.1088 8.84201 20.1088 9.15852 20.3041 9.35379L20.475 9.52566C21.8415 10.8925 21.8417 13.1082 20.475 14.4749L20.3041 14.6468C20.1088 14.8421 20.1088 15.1586 20.3041 15.3538L20.475 15.5257C21.8415 16.8926 21.8417 19.1082 20.475 20.475C19.1082 21.8417 16.8926 21.8415 15.5257 20.475L15.3538 20.3041C15.1586 20.1088 14.8421 20.1088 14.6468 20.3041L14.4749 20.475C13.1082 21.8417 10.8925 21.8415 9.52566 20.475L9.35379 20.3041C9.15852 20.1088 8.84201 20.1088 8.64675 20.3041L8.47487 20.475C7.10812 21.8417 4.89249 21.8415 3.52562 20.475C2.15878 19.1081 2.15878 16.8925 3.52562 15.5257L3.69652 15.3538C3.8917 15.1587 3.89152 14.8421 3.69652 14.6468L3.52562 14.4749C2.15878 13.1081 2.15878 10.8925 3.52562 9.52566L3.69652 9.35379C3.8917 9.15861 3.89152 8.84204 3.69652 8.64675L3.52562 8.47487C2.15878 7.10803 2.15878 4.89247 3.52562 3.52562C4.89247 2.15878 7.10803 2.15878 8.47487 3.52562L8.64675 3.69652C8.84204 3.89152 9.15861 3.8917 9.35379 3.69652L9.52566 3.52562C10.8925 2.15878 13.1081 2.15878 14.4749 3.52562L14.6468 3.69652C14.8421 3.89152 15.1587 3.8917 15.3538 3.69652L15.5257 3.52562ZM19.0609 4.93969C18.4751 4.3539 17.5256 4.3539 16.9398 4.93969L16.7679 5.11157C15.7917 6.0874 14.209 6.08722 13.2327 5.11157L13.0608 4.93969C12.4751 4.3539 11.5255 4.3539 10.9397 4.93969L10.7679 5.11157C9.79171 6.0874 8.20894 6.08722 7.23268 5.11157L7.0608 4.93969C6.47501 4.3539 5.52548 4.3539 4.93969 4.93969C4.3539 5.52548 4.3539 6.47501 4.93969 7.0608L5.11157 7.23268C6.08722 8.20894 6.0874 9.79171 5.11157 10.7679L4.93969 10.9397C4.3539 11.5255 4.3539 12.4751 4.93969 13.0608L5.11157 13.2327C6.08722 14.209 6.0874 15.7917 5.11157 16.7679L4.93969 16.9398C4.3539 17.5256 4.3539 18.4751 4.93969 19.0609C5.52551 19.6464 6.4751 19.6466 7.0608 19.0609L7.23268 18.889C8.20892 17.9131 9.79162 17.9131 10.7679 18.889L10.9397 19.0609C11.5255 19.6464 12.4751 19.6466 13.0608 19.0609L13.2327 18.889C14.209 17.9131 15.7917 17.9131 16.7679 18.889L16.9398 19.0609C17.5256 19.6464 18.4752 19.6466 19.0609 19.0609C19.6466 18.4752 19.6464 17.5256 19.0609 16.9398L18.889 16.7679C17.9131 15.7917 17.9131 14.209 18.889 13.2327L19.0609 13.0608C19.6466 12.4751 19.6464 11.5255 19.0609 10.9397L18.889 10.7679C17.9131 9.79162 17.9131 8.20892 18.889 7.23268L19.0609 7.0608C19.6466 6.4751 19.6464 5.52551 19.0609 4.93969ZM14.5003 7.50026C15.6048 7.5004 16.5003 8.39578 16.5003 9.50027V14.5003C16.5002 15.6047 15.6047 16.5002 14.5003 16.5003H9.50027C8.39578 16.5003 7.5004 15.6048 7.50026 14.5003V9.50027C7.50026 8.3957 8.3957 7.50026 9.50027 7.50026H14.5003ZM9.50027 14.5003H14.5003V9.50027H9.50027V14.5003Z\"/>",
  "bug-2": "<path d=\"M10.5621 4.14785C11.0262 4.05095 11.5071 4.00001 12 4.00001C12.4929 4.00001 12.9738 4.05095 13.4379 4.14785L15.1213 2.46448L16.5355 3.87869L15.4859 4.92834C16.7177 5.6371 17.7135 6.70996 18.3264 8.00001H21V10H18.9291C18.9758 10.3266 19 10.6605 19 11V12H21V14H19V15C19 15.3395 18.9758 15.6734 18.9291 16H21V18H18.3264C17.2029 20.365 14.7924 22 12 22C9.2076 22 6.7971 20.365 5.67363 18H3V16H5.07089C5.02417 15.6734 5 15.3395 5 15V14H3V12H5V11C5 10.6605 5.02417 10.3266 5.07089 10H3V8.00001H5.67363C6.28647 6.70996 7.28227 5.6371 8.51412 4.92834L7.46447 3.87869L8.87868 2.46448L10.5621 4.14785ZM12 6.00001C9.23858 6.00001 7 8.23859 7 11V15C7 17.7614 9.23858 20 12 20C14.7614 20 17 17.7614 17 15V11C17 8.23859 14.7614 6.00001 12 6.00001ZM9 14H15V16H9V14ZM9 10H15V12H9V10Z\"/>",
  "radar": "<path d=\"M12.5065 3.62326L11.4835 5.39501C8.57378 4.51629 5.96968 4.94531 5.07207 6.50001C3.89477 8.53915 5.86239 12.1524 9.75027 14.3971C13.6382 16.6418 17.7512 16.5392 18.9285 14.5C19.8261 12.9453 18.8956 10.4756 16.6797 8.39501L17.7026 6.62326C20.7847 9.33196 22.1654 12.8934 20.6605 15.5C18.8003 18.7221 13.4717 18.8551 8.75027 16.1292C4.0289 13.4033 1.47976 8.72208 3.34002 5.50001C4.84492 2.89344 8.61964 2.30849 12.5065 3.62326ZM15.8842 1.77277L17.6163 2.77277L12.6163 11.433L10.8842 10.433L15.8842 1.77277ZM6.73233 20H17.0003V22H5.01761C4.94008 22.0014 4.86194 21.9938 4.78481 21.9768C4.77025 21.9735 4.7558 21.97 4.74147 21.9662C4.6589 21.944 4.57784 21.9108 4.50028 21.866C4.47106 21.8492 4.44301 21.831 4.41616 21.8118C4.30161 21.7292 4.20524 21.623 4.1342 21.5003C4.06328 21.3772 4.01939 21.2404 4.00518 21.0997C4.00446 21.0924 4.00381 21.085 4.00325 21.0777C3.98786 20.883 4.02924 20.6819 4.13425 20.5L6.38425 16.6029L8.1163 17.6029L6.73233 20Z\"/>",
  "bear-smile": "<path d=\"M12 17C14.2091 17 16 15.2091 16 13H14C14 14.1046 13.1046 15 12 15 10.8954 15 10 14.1046 10 13H8C8 15.2091 9.79086 17 12 17ZM6.5 2C4.01472 2 2 4.01472 2 6.5 2 7.85729 2.60121 9.07332 3.54934 9.89751 3.19384 10.8656 3 11.911 3 13 3 17.9706 7.02944 22 12 22 16.9706 22 21 17.9706 21 13 21 11.911 20.8062 10.8656 20.4507 9.89751 21.3988 9.07332 22 7.85729 22 6.5 22 4.01472 19.9853 2 17.5 2 15.8737 2 14.4505 2.8624 13.6601 4.15297 13.1215 4.05246 12.5665 4 12 4 11.4335 4 10.8785 4.05246 10.3399 4.15297 9.5495 2.8624 8.12635 2 6.5 2ZM4 6.5C4 5.11929 5.11929 4 6.5 4 7.58033 4 8.50304 4.68577 8.8517 5.64896L9.1696 6.52718 10.0675 6.26991C10.6801 6.09435 11.3282 6 12 6 12.6718 6 13.3199 6.09435 13.9325 6.26991L14.8304 6.52718 15.1483 5.64896C15.497 4.68577 16.4197 4 17.5 4 18.8807 4 20 5.11929 20 6.5 20 7.43301 19.4894 8.24804 18.7275 8.67859L17.9141 9.13832 18.3176 9.98107C18.7547 10.8939 19 11.9169 19 13 19 16.866 15.866 20 12 20 8.13401 20 5 16.866 5 13 5 11.9169 5.24529 10.8939 5.6824 9.98107L6.08595 9.13832 5.27248 8.6786C4.51064 8.24805 4 7.43301 4 6.5Z\"/>",
  "ghost-4": "<path d=\"M12 2.5C14.4444 2.5 16.1339 3.18785 17.2529 4.4668C18.3245 5.69165 18.7323 7.31149 18.9863 8.83594C19.0865 9.43687 19.2716 9.7571 19.4355 9.94629C19.6048 10.1416 19.816 10.2726 20.1016 10.4023C20.2731 10.4803 20.3756 10.5183 20.5811 10.6074C20.7484 10.6801 20.9611 10.778 21.1621 10.9141C21.3716 11.056 21.5954 11.257 21.7607 11.5479C21.9285 11.8433 22 12.1676 22 12.5C22 13.0858 21.8286 13.5641 21.5479 13.959C21.2923 14.3183 20.9624 14.579 20.7422 14.7539C20.2589 15.1379 20.0589 15.3106 19.9795 15.7002C19.9323 15.9326 19.9737 16.3479 20.1533 16.9238C20.3234 17.469 20.5779 18.0357 20.8164 18.5078C21.3648 19.5941 20.4441 21.0119 19.1201 20.7178L16.8232 20.207C16.3748 20.1074 15.905 20.1657 15.4941 20.3711L13.7891 21.2236C12.663 21.7867 11.337 21.7867 10.2109 21.2236L8.50586 20.3711C8.09501 20.1657 7.62516 20.1074 7.17676 20.207L4.85547 20.7236C3.54334 21.0152 2.61697 19.6182 3.1582 18.5293C3.39795 18.047 3.65817 17.4641 3.83398 16.9082C4.02156 16.3149 4.06235 15.9064 4.02051 15.7002C3.94973 15.353 3.76082 15.1872 3.25488 14.7764C2.78037 14.391 2.00001 13.7517 2 12.5C2 12.1676 2.07146 11.8433 2.23926 11.5479C2.40457 11.257 2.62841 11.056 2.83789 10.9141C3.03885 10.778 3.25157 10.6801 3.41895 10.6074C3.62436 10.5183 3.72694 10.4803 3.89844 10.4023C4.18397 10.2726 4.39518 10.1416 4.56445 9.94629C4.72838 9.7571 4.91347 9.43687 5.01367 8.83594C5.26775 7.31149 5.67551 5.69165 6.74707 4.4668C7.86615 3.18785 9.55563 2.5 12 2.5ZM12 4.5C9.9447 4.5 8.88389 5.06231 8.25293 5.7832C7.57476 6.55825 7.23223 7.6888 6.98633 9.16406C6.83654 10.0628 6.52157 10.7429 6.07617 11.2568C5.6362 11.7645 5.12845 12.04 4.72656 12.2227C4.55471 12.3008 4.32104 12.3958 4.21582 12.4414C4.11256 12.4862 4.04628 12.5198 4.00195 12.5449C4.01091 12.763 4.09472 12.8818 4.51562 13.2236C4.93315 13.5627 5.74432 14.1473 5.97949 15.2998C6.12879 16.0321 5.9477 16.8557 5.74023 17.5117C5.62618 17.8723 5.48709 18.2303 5.34375 18.5654L6.74316 18.2549C7.63985 18.0556 8.5778 18.1713 9.39941 18.582L11.1055 19.4346C11.6685 19.7161 12.3315 19.7161 12.8945 19.4346L14.6006 18.582C15.4222 18.1713 16.3601 18.0556 17.2568 18.2549L18.6338 18.5605C18.492 18.2304 18.3557 17.8772 18.2441 17.5195C18.0381 16.8592 17.8691 16.0424 18.0205 15.2998C18.2628 14.1121 19.063 13.5339 19.499 13.1875C19.7383 12.9974 19.8488 12.897 19.918 12.7998C19.9575 12.7441 19.9907 12.6779 19.9971 12.5449C19.9527 12.5199 19.8869 12.486 19.7842 12.4414C19.679 12.3958 19.4453 12.3008 19.2734 12.2227C18.8715 12.04 18.3638 11.7645 17.9238 11.2568C17.4784 10.7429 17.1635 10.0628 17.0137 9.16406C16.7678 7.6888 16.4252 6.55825 15.7471 5.7832C15.1161 5.06231 14.0553 4.5 12 4.5ZM10 8.5C10.6904 8.5 11.25 9.2835 11.25 10.25C11.25 11.2165 10.6904 12 10 12C9.30964 12 8.75 11.2165 8.75 10.25C8.75 9.2835 9.30964 8.5 10 8.5ZM14 8.5C14.6904 8.5 15.25 9.2835 15.25 10.25C15.25 11.2165 14.6904 12 14 12C13.3096 12 12.75 11.2165 12.75 10.25C12.75 9.2835 13.3096 8.5 14 8.5Z\"/>",
  "aliens": "<path d=\"M12 2C16.6944 2 20.5 5.80558 20.5 10.5C20.5 17 15 22.5 12 22.5C9 22.5 3.5 17 3.5 10.5C3.5 5.80558 7.30558 2 12 2ZM12 4C8.41015 4 5.5 6.91015 5.5 10.5C5.5 15.2938 9.665 20.5 12 20.5C14.335 20.5 18.5 15.2938 18.5 10.5C18.5 6.91015 15.5899 4 12 4ZM17.5 11C17.6603 11 17.8186 11.0084 17.9746 11.0247C17.9916 11.1812 18 11.3396 18 11.5C18 13.9853 15.9853 16 13.5 16C13.3396 16 13.1812 15.9916 13.0252 15.9752C13.0084 15.8186 13 15.6603 13 15.5C13 13.0147 15.0147 11 17.5 11ZM6.5 11C8.98528 11 11 13.0147 11 15.5C11 15.6603 10.9916 15.8186 10.9753 15.9746C10.8186 15.9916 10.6603 16 10.5 16C8.01472 16 6 13.9853 6 11.5C6 11.3396 6.00839 11.1812 6.02475 11.0252C6.18121 11.0084 6.33963 11 6.5 11Z\"/>",
  "rocket-2": "<path d=\"M15.5018 20.0048C14.8432 21.5841 13.5794 22.848 12 23.5066C10.4206 22.848 9.15679 21.5841 8.49816 20.0048H10.7575C11.0838 20.4934 11.5051 20.9171 12 21.248C12.4949 20.9171 12.9162 20.4934 13.2425 20.0048H15.5018ZM18 14.8095L20 17.0777V19.0048H4V17.0777L6 14.8095V9.00478C6 5.52153 8.50442 2.55822 12 1.45999C15.4956 2.55822 18 5.52153 18 9.00478V14.8095ZM17.2692 17.0048L16 15.5653V9.00478C16 6.68694 14.4292 4.57431 12 3.58384C9.57078 4.57431 8 6.68694 8 9.00478V15.5653L6.73076 17.0048H17.2692ZM12 11.0048C10.8954 11.0048 10 10.1093 10 9.00478C10 7.90021 10.8954 7.00478 12 7.00478C13.1046 7.00478 14 7.90021 14 9.00478C14 10.1093 13.1046 11.0048 12 11.0048Z\"/>",
  "flask": "<path d=\"M15.9994 2V4H14.9994V7.24291C14.9994 8.40051 15.2506 9.54432 15.7357 10.5954L20.017 19.8714C20.3641 20.6236 20.0358 21.5148 19.2836 21.8619C19.0865 21.9529 18.8721 22 18.655 22H5.34375C4.51532 22 3.84375 21.3284 3.84375 20.5C3.84375 20.2829 3.89085 20.0685 3.98181 19.8714L8.26306 10.5954C8.74816 9.54432 8.99939 8.40051 8.99939 7.24291V4H7.99939V2H15.9994ZM13.3873 10.0012H10.6115C10.5072 10.3644 10.3823 10.7221 10.2371 11.0724L10.079 11.4335L6.12439 20H17.8734L13.9198 11.4335C13.7054 10.9691 13.5276 10.4902 13.3873 10.0012ZM10.9994 7.24291C10.9994 7.49626 10.9898 7.7491 10.9706 8.00087H13.0282C13.0189 7.87982 13.0119 7.75852 13.0072 7.63704L12.9994 7.24291V4H10.9994V7.24291Z\"/>",
}

const COLOR_LABELS: Array<[string, string]> = [
  ["#4b6f5a", "主色"],
  ["#579b6e", "成功绿"],
  ["#3b81e9", "信息蓝"],
  ["#efb041", "警告黄"],
  ["#ec5b56", "错误红"],
  ["#da5597", "粉色"],
  ["#605ce5", "紫色"],
  ["#f2c647", "明黄"],
  ["#ea873f", "橙色"],
  ["#55b5a6", "青绿"],
  ["#3f8ef7", "蓝色"],
  ["#8e8c98", "灰紫"],
  ["#20293a", "石板色"],
  ["#b49ef9", "薰衣草紫"],
  ["#7cb196", "鼠尾草绿"],
]

interface WorkspaceAppearance {
  icon: string
  color: string
}

interface EditorState {
  element: HTMLElement
  workspaceId: string
  saveButton: HTMLButtonElement
  nameInput: HTMLInputElement
  onSave: () => void
  onEnter: (event: KeyboardEvent) => void
}

function svg(icon: string): string {
  return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    + (ICON_PATHS[icon] ?? ICON_PATHS[DEFAULT_ICON]) + '</svg>'
}

function readAppearance(): Record<string, WorkspaceAppearance> {
  try {
    const value = JSON.parse(localStorage.getItem(WORKSPACE_APPEARANCE_STORE_KEY) || '{}')
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return {}
    const result: Record<string, WorkspaceAppearance> = {}
    for (const [id, entry] of Object.entries(value)) {
      if (typeof entry !== 'object' || entry === null) continue
      const icon = (entry as HostAny).icon
      const color = (entry as HostAny).color
      if (typeof icon !== 'string' || !(icon in ICON_PATHS)) continue
      if (typeof color !== 'string' || !COLOR_LABELS.some(([value]) => value === color)) continue
      result[id] = { icon, color }
    }
    return result
  } catch { return {} }
}

function writeAppearance(workspaceId: string, appearance: WorkspaceAppearance): void {
  const all = readAppearance()
  all[workspaceId] = appearance
  try { localStorage.setItem(WORKSPACE_APPEARANCE_STORE_KEY, JSON.stringify(all)) } catch { /* 隐私模式写不了，忽略 */ }
}

export function workspaceAppearanceEnabled(): boolean {
  try { return localStorage.getItem(WORKSPACE_APPEARANCE_KEY) !== '0' } catch { return true }
}

export function writeWorkspaceAppearance(on: boolean): void {
  try {
    if (on) localStorage.removeItem(WORKSPACE_APPEARANCE_KEY)
    else localStorage.setItem(WORKSPACE_APPEARANCE_KEY, '0')
  } catch { /* 隐私模式写不了，忽略 */ }
  applyWorkspaceAppearanceGate()
}

export function applyWorkspaceAppearanceGate(): void {
  const on = isEnabled() && workspaceAppearanceEnabled()
  document.documentElement.setAttribute('data-dsh-wb-ws-appearance', on ? 'on' : 'off')
  notifyGate()
}

function fiberOf(element: Element): HostAny {
  for (const key of Object.getOwnPropertyNames(element)) {
    if (key.startsWith('__reactFiber$')) return (element as HostAny)[key]
  }
  return null
}

function workspaceIdOf(element: Element, row: boolean): string {
  let node = fiberOf(element)
  for (let depth = 0; node !== null && node !== undefined && depth < 24; depth += 1) {
    const props = node.memoizedProps
    const value = row ? props?.group?.workspaceId : props?.project?.workspaceId
    if (typeof value === 'string' && value !== '') return value
    node = node.return
  }
  return ''
}

function nativeFolderSlot(row: HTMLElement): HTMLElement | null {
  for (const child of Array.from(row.children)) {
    if (!(child instanceof HTMLElement) || child.classList.contains('dsh-wb-ws-row-icon')) continue
    if (child.tagName === 'SPAN' && child.querySelector('svg') !== null) return child
  }
  return null
}

export function installWorkspaceAppearance(): Dispose {
  try {
    const previous = window.__dshWorkbuddyWorkspaceAppearance
    if (typeof previous === 'function') previous()
  } catch { /* 忽略 */ }
  for (const stale of document.querySelectorAll<HTMLElement>('.dsh-wb-ws-editor')) stale.remove()
  const editors = new Map<HTMLElement, EditorState>()

  function restoreRows(): void {
    for (const icon of document.querySelectorAll<HTMLElement>('.dsh-wb-ws-row-icon')) icon.remove()
    for (const slot of document.querySelectorAll<HTMLElement>('[data-dsh-wb-ws-native-icon]')) {
      slot.removeAttribute('data-dsh-wb-ws-native-icon')
    }
  }

  function syncRows(): void {
    const enabled = isEnabled() && workspaceAppearanceEnabled()
    const appearances = enabled ? readAppearance() : {}
    const keptIcons = new Set<HTMLElement>()
    const keptNative = new Set<HTMLElement>()
    for (const row of document.querySelectorAll<HTMLElement>('[data-row-key^="workspace:"]')) {
      const workspaceId = workspaceIdOf(row, true)
      const appearance = appearances[workspaceId]
      const native = nativeFolderSlot(row)
      let icon = row.querySelector<HTMLElement>(':scope > .dsh-wb-ws-row-icon')
      if (!enabled || appearance === undefined || native === null) {
        icon?.remove()
        native?.removeAttribute('data-dsh-wb-ws-native-icon')
        continue
      }
      if (icon === null) {
        icon = document.createElement('span')
        icon.setAttribute('aria-hidden', 'true')
        native.before(icon)
      }
      const className = 'dsh-wb-ws-row-icon ' + native.className
      if (icon.className !== className) icon.className = className
      if (icon.dataset.icon !== appearance.icon) {
        icon.dataset.icon = appearance.icon
        icon.innerHTML = svg(appearance.icon)
      }
      if (icon.dataset.color !== appearance.color) {
        icon.dataset.color = appearance.color
        icon.style.color = appearance.color
      }
      if (!native.hasAttribute('data-dsh-wb-ws-native-icon')) native.setAttribute('data-dsh-wb-ws-native-icon', '')
      keptIcons.add(icon)
      keptNative.add(native)
    }
    for (const icon of document.querySelectorAll<HTMLElement>('.dsh-wb-ws-row-icon')) {
      if (!keptIcons.has(icon)) icon.remove()
    }
    for (const slot of document.querySelectorAll<HTMLElement>('[data-dsh-wb-ws-native-icon]')) {
      if (!keptNative.has(slot)) slot.removeAttribute('data-dsh-wb-ws-native-icon')
    }
  }

  function closeEditor(dialog: HTMLElement): void {
    const editor = editors.get(dialog)
    if (editor === undefined) return
    editor.saveButton.removeEventListener('click', editor.onSave, true)
    editor.nameInput.removeEventListener('keydown', editor.onEnter)
    editor.element.remove()
    editors.delete(dialog)
  }

  function openEditor(dialog: HTMLElement): void {
    const workspaceId = workspaceIdOf(dialog, false)
    const nameInput = dialog.querySelector<HTMLInputElement>('.A9_Roa_nameInput')
    const buttons = Array.from(dialog.querySelectorAll<HTMLButtonElement>('button'))
    const saveButton = buttons[buttons.length - 1]
    if (workspaceId === '' || nameInput === null || saveButton === undefined) return
    for (const stale of dialog.querySelectorAll<HTMLElement>('.dsh-wb-ws-editor')) stale.remove()
    const saved = readAppearance()[workspaceId]
    let draftIcon = saved?.icon ?? DEFAULT_ICON
    let draftColor = saved?.color ?? DEFAULT_COLOR

    const element = document.createElement('div')
    element.className = 'dsh-wb-ws-editor'
    const iconLabel = document.createElement('div')
    iconLabel.className = 'dsh-wb-ws-editor-label'
    iconLabel.textContent = '图标'
    const iconGrid = document.createElement('div')
    iconGrid.className = 'dsh-wb-ws-icon-grid'
    iconGrid.setAttribute('role', 'group')
    iconGrid.setAttribute('aria-label', '工作区图标')
    const colorLabel = document.createElement('div')
    colorLabel.className = 'dsh-wb-ws-editor-label'
    colorLabel.textContent = '颜色'
    const colorGrid = document.createElement('div')
    colorGrid.className = 'dsh-wb-ws-color-grid'
    colorGrid.setAttribute('role', 'group')
    colorGrid.setAttribute('aria-label', '工作区颜色')

    function syncDraft(): void {
      element.style.setProperty('--dsh-wb-ws-draft', draftColor)
      for (const button of iconGrid.querySelectorAll<HTMLButtonElement>('button')) {
        const on = button.dataset.icon === draftIcon
        button.classList.toggle('is-on', on)
        button.setAttribute('aria-pressed', on ? 'true' : 'false')
      }
      for (const button of colorGrid.querySelectorAll<HTMLButtonElement>('button')) {
        const on = button.dataset.color === draftColor
        button.classList.toggle('is-on', on)
        button.setAttribute('aria-pressed', on ? 'true' : 'false')
      }
    }

    for (const [icon, label] of Object.entries(ICON_LABELS)) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'dsh-wb-ws-icon-choice'
      button.dataset.icon = icon
      button.setAttribute('aria-label', label)
      button.title = label
      button.innerHTML = svg(icon)
      button.addEventListener('click', () => { draftIcon = icon; syncDraft() })
      iconGrid.appendChild(button)
    }
    for (const [color, label] of COLOR_LABELS) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'dsh-wb-ws-color-choice'
      button.dataset.color = color
      button.style.setProperty('--dsh-wb-ws-color', color)
      button.setAttribute('aria-label', label)
      button.title = label
      button.addEventListener('click', () => { draftColor = color; syncDraft() })
      colorGrid.appendChild(button)
    }
    element.append(iconLabel, iconGrid, colorLabel, colorGrid)
    nameInput.insertAdjacentElement('afterend', element)
    syncDraft()

    const commit = (): void => {
      if (saveButton.disabled || nameInput.value.trim() === '') return
      writeAppearance(workspaceId, { icon: draftIcon, color: draftColor })
      syncRows()
    }
    const onEnter = (event: KeyboardEvent): void => {
      if (event.key === 'Enter' && !event.isComposing) commit()
    }
    saveButton.addEventListener('click', commit, true)
    nameInput.addEventListener('keydown', onEnter)
    editors.set(dialog, { element, workspaceId, saveButton, nameInput, onSave: commit, onEnter })
  }

  function syncEditors(): void {
    const dialogs = new Set(document.querySelectorAll<HTMLElement>('.A9_Roa_dialog'))
    for (const dialog of editors.keys()) {
      if (!dialog.isConnected || !dialogs.has(dialog)) closeEditor(dialog)
    }
    if (!isEnabled() || !workspaceAppearanceEnabled()) {
      for (const dialog of editors.keys()) closeEditor(dialog)
      return
    }
    for (const dialog of dialogs) {
      if (!editors.has(dialog)) openEditor(dialog)
    }
  }

  function sync(): void {
    syncRows()
    syncEditors()
  }

  let queued = false
  const observer = new MutationObserver(() => {
    if (queued) return
    queued = true
    queueMicrotask(() => { queued = false; sync() })
  })
  observer.observe(document.body, { childList: true, subtree: true })
  gateListeners.add(sync)
  applyWorkspaceAppearanceGate()
  sync()
  const dispose = (): void => {
    if (window.__dshWorkbuddyWorkspaceAppearance === dispose) {
      try { delete window.__dshWorkbuddyWorkspaceAppearance } catch { window.__dshWorkbuddyWorkspaceAppearance = null }
    }
    observer.disconnect()
    gateListeners.delete(sync)
    for (const dialog of editors.keys()) closeEditor(dialog)
    restoreRows()
    document.documentElement.removeAttribute('data-dsh-wb-ws-appearance')
  }
  window.__dshWorkbuddyWorkspaceAppearance = dispose
  return dispose
}
