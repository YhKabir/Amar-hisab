AMAR HISAB — PWA আপডেট

ফাইলগুলো
- index.html: ওয়েব অ্যাপ
- manifest.webmanifest: মোবাইল অ্যাপ ইনস্টল সেটিংস
- sw.js: অ্যাপ শেল অফলাইনে খোলার ক্যাশ
- assets/: নেভবার লোগো, ফ্যাভিকন ও অ্যাপ আইকন

HOSTINGER-এ প্রকাশ
1. ZIP ফাইলটি Extract করুন।
2. amar-hisab-pwa ফোল্ডারের ভেতরের সব ফাইল/ফোল্ডার Hostinger-এর public_html-এ আপলোড করুন।
   public_html/index.html, public_html/manifest.webmanifest, public_html/sw.js এবং
   public_html/assets/ এভাবে থাকতে হবে।
3. ওয়েবসাইট HTTPS-এ চালু থাকতে হবে (Hostinger SSL সক্রিয় করুন)।
4. Chrome দিয়ে সাইটটি অনলাইনে খুলুন, লগইন করুন এবং একবার সম্পূর্ণ লোড হতে দিন।
5. Chrome মেনু থেকে “Install app” বা “Add to Home screen” নির্বাচন করুন।
6. ইনস্টল করা অ্যাপটি একবার অনলাইনে খুলে রাখার পর অফলাইন মোড পরীক্ষা করুন।

অফলাইন ও সিঙ্ক
- Firestore IndexedDB persistent cache চালু করা হয়েছে।
- আগে লগইন করা ব্যবহারকারী অফলাইনে সংরক্ষিত ডেটা দেখতে এবং নতুন হিসাব/পরিবর্তন যোগ করতে পারবেন।
- অফলাইনে Firestore write স্থানীয়ভাবে queue হয়; ইন্টারনেট ফিরলে Firebase নিজে থেকেই একই users/{uid}/... পাথে সিঙ্ক করে।
- প্রথমবার লগইন/নতুন অ্যাকাউন্ট তৈরি করতে ইন্টারনেট প্রয়োজন।
- ব্রাউজার ডেটা/সাইট স্টোরেজ মুছে ফেললে অফলাইন ক্যাশ হারাতে পারে।

গুরুত্বপূর্ণ Firebase নিরাপত্তা
Firebase Console → Firestore Database → Rules-এ নিশ্চিত করুন যে প্রতিটি ইউজার শুধু নিজের UID-এর ডেটা পড়তে/লিখতে পারে। সাধারণ users/{userId}/... ডেটার জন্য উদাহরণ:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}

এই Rules আপনার বর্তমান প্রজেক্টের অন্য কোনো collection/rule থাকলে সেগুলোর সঙ্গে মিলিয়ে Firebase Console-এ প্রয়োগ করবেন; ZIP আপলোড করলেই Firestore Rules বদলায় না।

নোট: প্রথম অনলাইন ভিজিটে Firebase-এর মডিউলগুলো লোড হতে হবে। অ্যাপটি একবার অনলাইনে সম্পূর্ণ লোড করে ইনস্টল করার পরই অফলাইন ব্যবহার পরীক্ষা করুন।
