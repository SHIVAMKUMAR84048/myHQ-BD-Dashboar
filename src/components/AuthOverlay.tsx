import React from 'react'
import { Lock, Mail, CheckCircle } from 'lucide-react'

interface AuthOverlayProps {
  onDismiss: () => void
}

export default function AuthOverlay({ onDismiss }: AuthOverlayProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-8 space-y-6 animate-in fade-in zoom-in">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <Lock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Access Restricted</h1>
          <p className="text-muted text-sm">
            This dashboard is protected and contains sensitive sales data
          </p>
        </div>

        {/* Security Message */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-blue-900 text-sm">
                myHQ Gmail IDs Only
              </p>
              <p className="text-xs text-blue-800">
                Only authorized myHQ team members with a valid Gmail account can
                access this system.
              </p>
            </div>
          </div>
        </div>

        {/* Authentication Requirements */}
        <div className="space-y-3">
          <p className="font-semibold text-foreground text-sm">
            Authentication Required:
          </p>
          <ul className="space-y-2">
            {[
              'Valid myHQ Gmail account',
              'Two-factor authentication enabled',
              'Company VPN connection recommended',
              'Activity logged and monitored',
            ].map((req, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm text-foreground">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                {req}
              </li>
            ))}
          </ul>
        </div>

        {/* Warning */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-xs text-amber-900 font-semibold">
            ⚠️ WARNING: Unauthorized access attempts are logged and investigated.
            This system contains confidential business information.
          </p>
        </div>

        {/* Button */}
        <button
          onClick={onDismiss}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
        >
          I Confirm Access Authorization
        </button>

        {/* Footer */}
        <p className="text-xs text-center text-muted">
          By continuing, you agree to the Data Security Policy and Terms of Use.
        </p>
      </div>
    </div>
  )
}
