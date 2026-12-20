/** @jsxImportSource react */
import {useState} from 'react';
import {BookOpen,ExternalLink} from 'lucide-react';
import {isAndroidAsset} from '../open-evidence.js';
import {matchesText} from './catalog.js';
import {courseLink,studyURL,transferLinks} from './guide-links.js';

// Only match the external app by its public names in the toolkit.
export const matchesLearning=query=>matchesText(
  'Sổ tay ICU Học ICU Dược lâm sàng máy thở thông tim phải ECMO Impella RHC ICU Lab mô phỏng',query);

function StudyLink({href,children,transfer=false}){
  return <a className={transfer?'guide-legacy':'guide-link'} href={href}
    target={isAndroidAsset(location)?'_self':'_blank'} rel="noopener noreferrer" referrerPolicy="no-referrer">
    {!transfer&&<BookOpen size={17}/>}{children}<ExternalLink size={15}/>
  </a>;
}

export function LearningLink(){
  return <StudyLink href={studyURL}>Sổ tay ICU</StudyLink>;
}

export function StudyTransfer(){
  const [{course,simulator}]=useState(transferLinks);
  if(!course&&!simulator)return null;
  return <div className="study-transfer" lang="vi" translate="no">
    <p><b>Chuyển tiến độ cũ</b></p>
    <p>Chỉ mã bài hoặc mã ca đã hoàn thành được chuyển khi bạn chọn liên kết. Xác nhận trong Sổ tay ICU để gộp tiến độ. Không chia sẻ liên kết này.</p>
    {course&&<StudyLink href={course} transfer>Chuyển tiến độ học dược lâm sàng</StudyLink>}
    {simulator&&<StudyLink href={simulator} transfer>Chuyển tiến độ đọc và mô phỏng</StudyLink>}
  </div>;
}

export function StudyMoved({academy}){
  return <section className="study-moved" lang="vi" translate="no">
    <h1>Khóa học đã chuyển sang Sổ tay ICU</h1>
    <p>Bạn có thể mở lại nội dung đã lưu trong ứng dụng riêng.</p>
    <StudyLink href={courseLink(academy)}>{academy.kind?'Mở nội dung này':'Mở khóa học'}</StudyLink>
    <StudyTransfer/>
  </section>;
}
