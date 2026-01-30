import { useState } from 'react'

export default function DashboardAlt3() {
  const [activeChannel, setActiveChannel] = useState('all-stairtup')
  const [message, setMessage] = useState('')

  const channels = [
    { id: 'all-stairtup', name: 'all-stairtup', unread: 0 },
    { id: 'new-channel', name: 'new-channel', unread: 2 },
    { id: 'social', name: 'social', unread: 0 },
  ]

  const cards = [
    {
      title: 'Add company handbook',
      subtitle: 'Canvas template',
      color: 'from-teal-900 to-teal-800',
      icon: 'fa-book',
    },
    {
      title: 'Personalize a welcome message',
      subtitle: 'Record a short video clip',
      color: 'from-orange-900 to-orange-800',
      icon: 'fa-video',
    },
    {
      title: 'Invite teammates',
      subtitle: 'Add your whole team',
      color: 'from-purple-900 to-purple-800',
      icon: 'fa-users',
    },
  ]

  return (
    <div className="flex h-screen bg-[#1a1d2e] text-gray-100">
      {/* Left Sidebar */}
      <div className="w-64 bg-[#0f1117] flex flex-col border-r border-gray-800">
        {/* Workspace Header */}
        <div className="p-4 border-b border-gray-800">
          <button className="flex items-center justify-between w-full hover:bg-gray-800 rounded-lg p-2 transition-colors">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-coral flex items-center justify-center text-white font-bold text-sm">
                S
              </div>
              <span className="font-semibold text-white">Stairtup</span>
            </div>
            <i className="fas fa-chevron-down text-gray-400 text-xs"></i>
          </button>
        </div>

        {/* Promo Banner */}
        <div className="m-4 p-4 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-coral flex items-center justify-center text-white">
              <i className="fas fa-rocket"></i>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-sm text-white mb-1">Get 25% off Pro</div>
              <div className="text-xs text-gray-400">7 days left on this offer</div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          {/* Quick Links */}
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-300">
            <i className="fas fa-comments w-4"></i>
            <span>Huddles</span>
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-300">
            <i className="fas fa-address-book w-4"></i>
            <span>Directories</span>
          </button>

          {/* Starred */}
          <div className="pt-4">
            <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-400">
              <i className="fas fa-star text-xs"></i>
              <span>Starred</span>
            </button>
            <div className="text-xs text-gray-500 px-3 py-2">
              Drag and drop important stuff here
            </div>
          </div>

          {/* Channels */}
          <div className="pt-2">
            <button className="w-full flex items-center justify-between px-3 py-1 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <i className="fas fa-chevron-down text-xs"></i>
                <span className="font-medium">Channels</span>
              </div>
            </button>
            <div className="mt-1 space-y-0.5">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setActiveChannel(channel.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg transition-colors text-sm ${
                    activeChannel === channel.id
                      ? 'bg-gradient-coral text-white font-medium'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-gray-400">#</span>
                    <span>{channel.name}</span>
                  </div>
                  {channel.unread > 0 && (
                    <span className="px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                      {channel.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Direct Messages */}
          <div className="pt-4">
            <button className="w-full flex items-center justify-between px-3 py-1 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <i className="fas fa-chevron-down text-xs"></i>
                <span className="font-medium">Direct messages</span>
              </div>
            </button>
            <div className="mt-1 space-y-0.5">
              <button className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-300">
                <div className="relative">
                  <div className="w-6 h-6 rounded-full bg-gradient-coral flex items-center justify-center text-white text-xs font-semibold">
                    S
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0f1117]"></div>
                </div>
                <span>Sal</span>
                <span className="text-gray-500 text-xs">you</span>
              </button>
            </div>
          </div>

          {/* Apps */}
          <div className="pt-4 pb-4">
            <button className="w-full flex items-center justify-between px-3 py-1 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <i className="fas fa-chevron-down text-xs"></i>
                <span className="font-medium">Apps</span>
              </div>
            </button>
            <div className="mt-1">
              <button className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors text-sm text-gray-300">
                <div className="flex items-center gap-2">
                  <i className="fas fa-robot text-coral-400"></i>
                  <span>Slackbot</span>
                </div>
                <span className="px-2 py-0.5 bg-gray-700 text-white text-xs rounded-full">1</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-800">
          <div className="text-xs text-gray-500 mb-3">
            Slack works better when you use it together.
          </div>
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm text-white">
            <i className="fas fa-user-plus"></i>
            <span>Invite teammates</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-gray-800 bg-[#0f1117]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <i className="fas fa-hashtag text-gray-400"></i>
              <span className="font-semibold text-white">{activeChannel}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 flex items-center gap-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-sm">
              <i className="fas fa-user-plus text-gray-300"></i>
              <span className="text-gray-300">Invite teammates</span>
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
              <i className="fas fa-headphones text-gray-400"></i>
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
              <i className="fas fa-bell text-gray-400"></i>
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
              <i className="fas fa-search text-gray-400"></i>
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
              <i className="fas fa-ellipsis-v text-gray-400"></i>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {/* Pinned Message */}
          <div className="px-6 py-4 bg-gray-800/30 border-b border-gray-800">
            <div className="flex items-start gap-2">
              <i className="fas fa-star text-yellow-500 text-sm mt-0.5"></i>
              <div className="text-sm text-gray-300">
                Share announcements and updates about company news, upcoming events, or teammates who deserve some kudos.
              </div>
            </div>
          </div>

          {/* Cards Section */}
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {cards.map((card, index) => (
                <div
                  key={index}
                  className={`rounded-2xl bg-gradient-to-br ${card.color} p-6 hover:shadow-xl transition-all cursor-pointer`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                      <i className={`fas ${card.icon} text-2xl text-white`}></i>
                    </div>
                    <div>
                      <h3 className="font-semibold text-white mb-1">{card.title}</h3>
                      <p className="text-sm text-gray-300">{card.subtitle}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Date Divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="h-px flex-1 bg-gray-800"></div>
              <button className="px-3 py-1 bg-gray-800 hover:bg-gray-700 rounded-full text-xs text-gray-400 transition-colors">
                Today
              </button>
              <div className="h-px flex-1 bg-gray-800"></div>
            </div>

            {/* Messages */}
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-coral flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  S
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-semibold text-white">Sal</span>
                    <span className="text-xs text-gray-500">9:42 AM</span>
                  </div>
                  <div className="text-sm text-gray-300">
                    joined #all-stairtup.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-gray-800 bg-[#0f1117]">
          <div className="rounded-xl border border-gray-700 bg-gray-800/50 overflow-hidden">
            {/* Formatting Toolbar */}
            <div className="flex items-center gap-1 px-3 py-2 border-b border-gray-700">
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-bold text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-italic text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-underline text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-strikethrough text-sm"></i>
              </button>
              <div className="w-px h-4 bg-gray-700 mx-1"></div>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-link text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-list-ul text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-list-ol text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-quote-left text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-code text-sm"></i>
              </button>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-braille text-sm"></i>
              </button>
            </div>

            {/* Text Input */}
            <div className="px-4 py-3">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Message #${activeChannel}`}
                className="w-full bg-transparent text-gray-300 placeholder-gray-500 focus:outline-none text-sm"
              />
            </div>

            {/* Bottom Toolbar */}
            <div className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2">
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-plus text-sm"></i>
                </button>
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-font text-sm"></i>
                </button>
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-smile text-sm"></i>
                </button>
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-at text-sm"></i>
                </button>
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-video text-sm"></i>
                </button>
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-microphone text-sm"></i>
                </button>
                <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                  <i className="fas fa-square-check text-sm"></i>
                </button>
              </div>
              <button className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-gray-300 transition-colors">
                <i className="fas fa-paper-plane text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
