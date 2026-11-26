import { useEffect, useRef, useState } from 'react'
import './App.css'

const slots = [
	{ time: '08:00', free: true },
	{ time: '09:00', free: false },
	{ time: '10:00', free: true },
	{ time: '11:00', free: true },
	{ time: '12:00', free: false },
	{ time: '13:00', free: true },
	{ time: '14:00', free: false },
	{ time: '15:00', free: true }
]

function Icon({ name, size = 18 }: { name: string; size?: number }) {
	const paths: Record<string, React.ReactNode> = {
		sun: (
			<>
				<circle cx="12" cy="12" r="4" />
				<path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41" />
			</>
		),
		moon: (
			<g>
				<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
			</g>
		),
		pin: (
			<>
				<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
				<circle cx="12" cy="10" r="2.5" />
			</>
		),
		phone: (
			<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />
		),
		copy: (
			<>
				<rect x="9" y="9" width="13" height="13" rx="2" />
				<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
			</>
		),
		card: (
			<>
				<rect x="2" y="5" width="20" height="14" rx="3" />
				<path d="M2 10h20M6 15h4" />
			</>
		),
		ruler: (
			<>
				<path d="M3 3h18v18H3z" />
				<path d="m3 9 3-3M3 15l6-6M9 21l12-12M15 21l6-6" />
			</>
		),
	}
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			{paths[name]}
		</svg>
	)
}

function Mascot() {
	const headRef = useRef<HTMLDivElement>(null)
	const pupilRefs = useRef<(HTMLSpanElement | null)[]>([])

	useEffect(() => {
		let frame = 0
		let targetAngle = 0
		let targetTilt = 0
		let currentAngle = 0
		let currentTilt = 0

		const handleMove = (event: PointerEvent) => {
			const rect = headRef.current?.getBoundingClientRect()
			if (!rect) return
			const cx = rect.left + rect.width / 2
			const cy = rect.top + rect.height / 2
			targetAngle = Math.max(-12, Math.min(12, (event.clientX - cx) * 0.035))
			targetTilt = Math.max(-7, Math.min(7, (event.clientY - cy) * 0.025))
		}

		const animate = () => {
			currentAngle += (targetAngle - currentAngle) * 0.12
			currentTilt += (targetTilt - currentTilt) * 0.12
			if (headRef.current) {
				headRef.current.style.transform = `rotate(${currentAngle * 0.32}deg) translateY(${currentTilt * 0.25}px)`
			}
			pupilRefs.current.forEach((pupil) => {
				if (pupil) pupil.style.transform = `translate(${currentAngle * 0.28}px, ${currentTilt * 0.32}px)`
			})
			frame = requestAnimationFrame(animate)
		}

		window.addEventListener('pointermove', handleMove, { passive: true })
		frame = requestAnimationFrame(animate)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('pointermove', handleMove)
		}
	}, [])

	return (
		<div className="mascot" aria-label="Interactive field mascot">
			<div className="antenna"><span /></div>
			<div className="robot-head" ref={headRef}>
				<div className="eye"><span ref={(node) => { pupilRefs.current[0] = node }} /></div>
				<div className="eye"><span ref={(node) => { pupilRefs.current[1] = node }} /></div>
			</div>
		</div>
	)
}

function AmbientCanvas({ dark }: { dark: boolean }) {
	const canvasRef = useRef<HTMLCanvasElement>(null)

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return
		const context = canvas.getContext('2d')
		if (!context) return

		let frame = 0
		let width = 0
		let height = 0
		const pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 }
		const smooth = { x: pointer.x, y: pointer.y }

		const resize = () => {
			const ratio = Math.min(window.devicePixelRatio || 1, 2)
			width = window.innerWidth
			height = window.innerHeight
			canvas.width = width * ratio
			canvas.height = height * ratio
			canvas.style.width = `${width}px`
			canvas.style.height = `${height}px`
			context.setTransform(ratio, 0, 0, ratio, 0, 0)
		}
		const move = (event: PointerEvent) => {
			pointer.x = event.clientX
			pointer.y = event.clientY
		}

		const draw = (time: number) => {
			smooth.x += (pointer.x - smooth.x) * 0.055
			smooth.y += (pointer.y - smooth.y) * 0.055
			context.clearRect(0, 0, width, height)

			context.fillStyle = dark ? '#111713' : '#edf4ef'
			context.fillRect(0, 0, width, height)
			context.globalCompositeOperation = 'screen'

			const blobs = [
				{ x: smooth.x, y: smooth.y, r: 230, color: dark ? '42, 118, 73' : '70, 176, 112' },
				{ x: width * 0.17 + Math.sin(time * 0.00035) * 90, y: height * 0.16, r: 300, color: dark ? '25, 75, 92' : '119, 187, 169' },
				{ x: width * 0.84 + Math.cos(time * 0.00028) * 80, y: height * 0.78, r: 280, color: dark ? '92, 59, 24' : '238, 194, 113' },
			]

			for (const blob of blobs) {
				const gradient = context.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.r)
				gradient.addColorStop(0, `rgba(${blob.color}, ${dark ? 0.30 : 0.38})`)
				gradient.addColorStop(0.55, `rgba(${blob.color}, ${dark ? 0.13 : 0.16})`)
				gradient.addColorStop(1, `rgba(${blob.color}, 0)`)
				context.fillStyle = gradient
				context.beginPath()
				context.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2)
				context.fill()
			}

			context.globalCompositeOperation = 'source-over'
			frame = requestAnimationFrame(draw)
		}

		resize()
		window.addEventListener('resize', resize)
		window.addEventListener('pointermove', move, { passive: true })
		frame = requestAnimationFrame(draw)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('resize', resize)
			window.removeEventListener('pointermove', move)
		}
	}, [dark])

	return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}

function App() {
	const [dark, setDark] = useState(false)
	const [copied, setCopied] = useState('')
	const [selectedSlot, setSelectedSlot] = useState('10:00')

	useEffect(() => {
		document.documentElement.dataset.theme = dark ? 'dark' : 'light'
	}, [dark])

	const copyText = async (text: string, label: string) => {
		await navigator.clipboard?.writeText(text)
		setCopied(label)
		window.setTimeout(() => setCopied(''), 1600)
	}

	return (
		<main className="page-shell">
			<AmbientCanvas dark={dark} />
			<article className="venue-card">
				<header className="card-topbar">
					<div className="brand">
						<span className="brand-mark">K</span>
						<span>
							KAJIN <b>ARENA</b>
						</span>
					</div>
					<div className="top-actions">
						<button
							className="theme-toggle"
							onClick={() => setDark(!dark)}
							aria-label="Toggle day and night mode"
						>
							<span className={!dark ? 'active' : ''}>
								<Icon name="sun" size={15} />
							</span>
							<span className={dark ? 'active' : ''}>
								<Icon name="moon" size={15} />
							</span>
						</button>
						<Mascot />
					</div>
				</header>

				<section className="hero-section">
					<div className="field-photo">
						<img
							src="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1400&q=90"
							alt="Green outdoor sports field"
						/>
						<span className="status-pill">
							<i /> Hozir ochiq
						</span>
					</div>

					<div className="venue-info">
						<div>
							<p className="eyebrow">PROFESSIONAL MAYDON</p>
							<h1>Mini-Futbol Arenasi</h1>
							<a
								className="location-row"
								href="https://maps.google.com/?q=41.311081,69.240562"
								target="_blank"
								rel="noreferrer"
							>
								<span>
									<Icon name="pin" size={15} />
								</span>
								<span>Xaritada ochish</span>
							</a>
						</div>

						<div className="dimensions">
							<div>
								<Icon name="ruler" size={18} />
								<span>
									<small>Eni</small>
									<strong>20 m</strong>
								</span>
							</div>
							<div>
								<Icon name="ruler" size={18} />
								<span>
									<small>Bo'yi</small>
									<strong>40 m</strong>
								</span>
							</div>
						</div>

						<div className="contact-row">
							<div className="contact-label">
								<Icon name="phone" size={16} />
								<span>
									<small>Telefon raqam</small>
									<strong>+998 90 123 45 67</strong>
								</span>
							</div>
							<div className="contact-actions">
								<button
									onClick={() => copyText('+998901234567', 'Phone')}
									aria-label="Copy phone number"
								>
									<Icon name="copy" size={16} />
								</button>
								<a href="tel:+998901234567">Qo'ng'iroq</a>
							</div>
						</div>
					</div>
				</section>

				<section className="details-grid">
					<div className="panel pricing-panel">
						<div className="panel-heading">
							<span>NARXLAR</span>
							<small>1 soat uchun</small>
						</div>
						<div className="price-row">
							<span>
								<i className="sun-dot">
									<Icon name="sun" size={15} />
								</i>{' '}
								Kunduzgi
							</span>
							<strong>
								150 000 <small>so'm</small>
							</strong>
						</div>
						<div className="price-row night">
							<span>
								<i className="moon-dot">
									<Icon name="moon" size={14} />
								</i>{' '}
								Kechki
							</span>
							<strong>
								200 000 <small>so'm</small>
							</strong>
						</div>
					</div>

					<div className="panel payment-panel">
						<div className="panel-heading">
							<span>TO'LOV USULLARI</span>
						</div>
						<div className="card-number">
							<Icon name="card" size={18} />
							<strong>8600 1234 5678 9012</strong>
							<button
								onClick={() => copyText('8600123456789012', 'Card')}
								aria-label="Copy card number"
							>
								<Icon name="copy" size={16} />
							</button>
						</div>
						<p>O'zimizga ham to'lovni berishingiz mumkin</p>
					</div>
				</section>

				<section className="availability">
					<div className="availability-head">
						<div>
							<p>
								BUGUN <strong>24 noyabr</strong>
							</p>
							<span>Bandlik holati</span>
						</div>
						<div className="legend">
							<span>
								<i className="free-dot" /> Bo'sh
							</span>
							<span>
								<i className="busy-dot" /> Band
							</span>
						</div>
					</div>

					<div className="slots">
						{slots.map((slot) => (
							<button
								key={slot.time}
								className={`${
									slot.free ? 'free' : 'busy'
								} ${selectedSlot === slot.time && slot.free ? 'selected' : ''}`}
								disabled={!slot.free}
								onClick={() => setSelectedSlot(slot.time)}
							>
								<strong>{slot.time}</strong>
								<small>{slot.free ? 'Bo‘sh' : 'Band'}</small>
							</button>
						))}
					</div>
				</section>

				<button
					className="book-button"
					onClick={() =>
						document.querySelector('.availability')?.scrollIntoView({
							behavior: 'smooth',
						})
					}
				>
					<span>BRON QILISH</span>
					<strong>- {selectedSlot}</strong>
					<span className="arrow">→</span>
				</button>

				{copied && (
					<div className="toast">
						{copied === 'Card'
							? 'Karta raqami'
							: 'Telefon raqami'}{' '}
						nusxalandi
					</div>
				)}
			</article>
		</main>
	)
}

export default App
