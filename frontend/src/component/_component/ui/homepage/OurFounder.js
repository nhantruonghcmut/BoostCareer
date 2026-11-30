const perspectives = [
  {
    name: "Thanh Hang Dang",
    quote: "Mỗi giấc mơ lớn đều bắt đầu từ một niềm tin nhỏ – rằng ai cũng xứng đáng có cơ hội để phát triển sự nghiệp và sống đúng với giá trị của mình.",
  },
  {
    name: "Van Nhan Truong",
    quote: "Chúng tôi tin rằng, sự đơn giản mang lại hiệu quả vượt trội. Mọi thứ được tối giản để bạn có thể dễ dàng tiếp cận và tận hưởng trải nghiệm tốt nhất.",
  },
  {
    name: "HCMUT Software",
    quote: "Dịch vụ của bạn đã thành cầu nối giữa chúng tôi và những ứng viên tài năng, chúng tôi rất trân trọng điều đó và mong sự hợp tác này ngày càng phát triển.",
  },
];

export default function FounderSection() {
  return (
    <section className="career-section" aria-labelledby="career-perspectives">
      <div className="career-section-heading">
        <h2 id="career-perspectives">Góc nhìn về BoostCareer</h2>
      </div>
      <ul className="career-founder-grid">
        {perspectives.map(({ name, quote }) => (
          <li key={name}>
            <figure>
              <blockquote>{quote}</blockquote>
              <figcaption>{name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
