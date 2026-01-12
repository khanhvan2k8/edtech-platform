"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../lib/api';
import { ArrowRight, CheckCircle, Clock, Star, Zap } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  price: number;
  category: string;
  thumbnail: string;
}

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        setCourses(res.data);
      } catch (err) {
        console.error("Failed to fetch courses", err);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="min-h-screen pt-16 lg:pl-64">
      {/* 
         lg:pl-64 adds padding to the left to account for the fixed Sidebar 
         pt-16 adds padding to top for the Navbar 
      */}

      {/* Hero Banner Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-500 text-white py-12 px-6 relative overflow-hidden border-b-4 border-blue-800">
        <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <div className="inline-block bg-white/20 px-3 py-1 rounded-full text-xs font-bold mb-4 uppercase tracking-widest border border-white/30">
              Kỳ Thi Quốc Gia 2026
            </div>
            <h1 className="text-4xl md:text-6xl font-black mb-4 uppercase italic tracking-tighter" style={{ textShadow: '4px 4px 0px rgba(0,0,0,0.2)' }}>
              Khóa Học Mới ✨
            </h1>
            <p className="text-blue-100 text-lg max-w-lg font-medium">
              Tổng hợp các khóa học chất lượng cao, cập nhật liên tục cho học sinh, sinh viên và người đi làm.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 justify-center md:justify-start">
              <button className="px-8 py-3 bg-yellow-400 text-yellow-900 font-black rounded-lg btn-vintage uppercase text-sm border-2 border-yellow-500 hover:bg-yellow-300">
                Đăng ký ngay
              </button>
              <button className="px-8 py-3 bg-white/10 text-white font-bold rounded-lg border-2 border-white/30 hover:bg-white/20">
                Tìm hiểu thêm
              </button>
            </div>
          </div>

          {/* Countdown Widget */}
          <div className="bg-white/10 bg-opacity-10 backdrop-blur-md p-6 rounded-2xl border border-white/20 transform rotate-2 hover:rotate-0 transition-transform duration-300">
            <p className="text-center text-blue-200 font-bold mb-4 uppercase text-xs">Thời gian còn lại</p>
            <div className="flex gap-4 text-center">
              <CountdownUnit val="120" label="Ngày" />
              <CountdownUnit val="08" label="Giờ" />
              <CountdownUnit val="45" label="Phút" />
            </div>
          </div>
        </div>

        {/* Decorative Circles */}
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl mix-blend-overlay"></div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto p-6 md:p-10 space-y-16">

        {/* Section: Featured Courses */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-8 w-2 bg-red-500 rounded-full"></div>
            <h2 className="text-2xl md:text-3xl font-black text-gray-800 uppercase tracking-tight">Khóa Học Nổi Bật</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.length > 0 ? courses.map((course, idx) => (
              <CourseCard key={course.id} course={course} colorIdx={idx} />
            )) : (
              // Skeleton / Placeholder if no courses
              [1, 2, 3].map(i => (
                <div key={i} className="h-80 bg-gray-200 rounded-xl animate-pulse"></div>
              ))
            )}
          </div>
        </section>

        {/* Section: New Methods */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="h-8 w-2 bg-green-500 rounded-full"></div>
            <h2 className="text-2xl md:text-3xl font-black text-gray-800 uppercase tracking-tight">Phương pháp mới</h2>
          </div>
          <div className="bg-white p-8 rounded-2xl border-2 border-dashed border-gray-300">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <FeatureBox icon="🚀" title="Tốc độ X2" desc="Chương trình học rút gọn, tập trung vào trọng tâm." />
              <FeatureBox icon="🧠" title="Siêu trí nhớ" desc="Ứng dụng Spaced Repetition giúp nhớ lâu." />
              <FeatureBox icon="💎" title="Thực chiến" desc="Bài tập thực hành chiếm 70% thời lượng." />
            </div>
          </div>
        </section>

      </div>

      {/* Vintage Footer */}
      <footer className="bg-[#1a1a1a] text-white py-12 mt-20 border-t-4 border-red-500">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-black italic mb-4">"Học không chơi đánh rơi tuổi trẻ"</h3>
          <p className="text-gray-500 mb-8">Admin KhoaHocMoi.com © 2026. All rights reserved.</p>
          <div className="flex justify-center gap-4">
            <FooterLink label="Facebook" />
            <FooterLink label="TikTok" />
            <FooterLink label="Zalo Group" />
          </div>
        </div>
      </footer>
    </div>
  );
}

// Sub-components for cleaner code

function CountdownUnit({ val, label }: { val: string, label: string }) {
  return (
    <div className="bg-gray-900 text-white rounded-lg p-3 min-w-[70px] shadow-lg border border-gray-700">
      <div className="text-2xl font-black text-red-500">{val}</div>
      <div className="text-[10px] uppercase text-gray-400 font-bold mt-1">{label}</div>
    </div>
  );
}

function CourseCard({ course, colorIdx }: { course: Course, colorIdx: number }) {
  // Rotating border colors for variety
  const colors = ['border-blue-500', 'border-red-500', 'border-green-500', 'border-yellow-500'];
  const badgeColors = ['bg-blue-600', 'bg-red-600', 'bg-green-600', 'bg-yellow-600'];

  const borderColor = colors[colorIdx % colors.length];
  const badgeColor = badgeColors[colorIdx % badgeColors.length];

  return (
    <div className={`card-vintage overflow-hidden group border-2 ${borderColor}`}>
      <div className="relative h-48 bg-gray-100 border-b border-gray-200">
        {/* Fallback image if thumbnail is broken */}
        <div className="absolute inset-0 flex items-center justify-center text-4xl">📚</div>
        {course.thumbnail && (
          <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
        )}
        <div className={`absolute top-4 left-4 px-3 py-1 ${badgeColor} text-white text-xs font-bold uppercase rounded-md shadow-md`}>
          {course.category}
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 leading-snug mb-3 group-hover:text-blue-600 transition-colors">
          {course.title}
        </h3>
        <div className="space-y-2 mb-6">
          <li className="flex items-center text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
            <span>Full HD Video 4K</span>
          </li>
          <li className="flex items-center text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
            <span>Tài liệu PDF đi kèm</span>
          </li>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-dashed border-gray-300">
          <span className="text-2xl font-black text-red-600">
            {course.price === 0 ? 'FREE' : course.price.toLocaleString() + 'đ'}
          </span>
          <Link href={`/courses/${course.id}`} className="w-10 h-10 bg-gray-900 hover:bg-blue-600 text-white rounded-lg flex items-center justify-center shadow-lg transition-transform hover:rotate-12">
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
}

function FeatureBox({ icon, title, desc }: any) {
  return (
    <div className="p-4">
      <div className="text-5xl mb-4">{icon}</div>
      <h4 className="font-bold text-lg mb-2">{title}</h4>
      <p className="text-gray-500 text-sm">{desc}</p>
    </div>
  );
}

function FooterLink({ label }: { label: string }) {
  return (
    <a href="#" className="px-4 py-2 bg-gray-800 rounded-full text-sm font-bold hover:bg-white hover:text-black transition-colors">
      {label}
    </a>
  )
}
