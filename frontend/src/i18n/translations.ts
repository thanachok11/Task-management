export const translations = {
  en: {
    // Sidebar
    workspaces: 'Workspaces',
    settings: 'Settings',

    // Settings page headings
    settingsTitle: 'Settings',
    profile: 'Profile',
    preferences: 'Preferences',
    notifications: 'Notifications',
    security: 'Security',

    // Profile tab
    profileDetails: 'Profile Details',
    profileDesc: 'Update your personal information and email address.',
    fullName: 'Full Name',
    emailAddress: 'Email Address',
    saveChanges: 'Save Changes',
    saving: 'Saving...',

    // Preferences tab
    customize: 'Customize your ProTasker experience.',
    theme: 'Theme',
    systemDefault: 'System Default',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    language: 'Language',
    savePrefs: 'Save Preferences',

    // Notifications tab
    notifDesc: 'Choose what you want to be notified about.',
    emailTask: 'Email on Task Assignment',
    emailMention: 'Email on Comment Mentions',
    pushNotif: 'Enable Browser Push Notifications',
    saveNotifs: 'Save Notifications',

    // Security tab
    secDesc: 'Manage your password and security settings.',
    currentPwd: 'Current Password',
    newPwd: 'New Password',
    confirmPwd: 'Confirm New Password',
    updatePwd: 'Update Password',
    updating: 'Updating...',

    // Messages
    successProfile: 'Profile updated successfully!',
    successPwd: 'Password changed successfully!',
    successPrefs: 'Preferences saved.',
  },
  th: {
    // Sidebar
    workspaces: 'พื้นที่ทำงาน',
    settings: 'การตั้งค่า',

    // Settings page headings
    settingsTitle: 'การตั้งค่า',
    profile: 'โปรไฟล์',
    preferences: 'ความพึงพอใจ',
    notifications: 'การแจ้งเตือน',
    security: 'ความปลอดภัย',

    // Profile tab
    profileDetails: 'รายละเอียดโปรไฟล์',
    profileDesc: 'อัปเดตข้อมูลส่วนตัวและที่อยู่อีเมลของคุณ',
    fullName: 'ชื่อ - นามสกุล',
    emailAddress: 'ที่อยู่อีเมล',
    saveChanges: 'บันทึกการเปลี่ยนแปลง',
    saving: 'กำลังบันทึก...',

    // Preferences tab
    customize: 'ปรับแต่งประสบการณ์การใช้งาน ProTasker',
    theme: 'ธีม',
    systemDefault: 'ตามระบบ',
    lightMode: 'โหมดสว่าง',
    darkMode: 'โหมดมืด',
    language: 'ภาษา',
    savePrefs: 'บันทึกการตั้งค่า',

    // Notifications tab
    notifDesc: 'เลือกสิ่งที่คุณต้องการรับการแจ้งเตือน',
    emailTask: 'อีเมลเมื่อได้รับมอบหมายงาน',
    emailMention: 'อีเมลเมื่อมีการแท็กชื่อในคอมเมนต์',
    pushNotif: 'เปิดใช้งานการแจ้งเตือนผ่านเบราว์เซอร์',
    saveNotifs: 'บันทึกการแจ้งเตือน',

    // Security tab
    secDesc: 'จัดการรหัสผ่านและการตั้งค่าความปลอดภัย',
    currentPwd: 'รหัสผ่านปัจจุบัน',
    newPwd: 'รหัสผ่านใหม่',
    confirmPwd: 'ยืนยันรหัสผ่านใหม่',
    updatePwd: 'อัปเดตรหัสผ่าน',
    updating: 'กำลังอัปเดต...',

    // Messages
    successProfile: 'อัปเดตโปรไฟล์สำเร็จ!',
    successPwd: 'เปลี่ยนรหัสผ่านสำเร็จ!',
    successPrefs: 'บันทึกการตั้งค่าสำเร็จแล้ว',
  },
} as const;

export type Locale = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;
