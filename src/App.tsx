import SettingsForm from './components/SettingsForm'
import './App.css'

function App() {
  const handleSave = async (data: { email: string; password: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    console.log('Saved settings:', data)
  }

  return (
    <main>
      <SettingsForm onSave={handleSave} />
    </main>
  )
}

export default App
