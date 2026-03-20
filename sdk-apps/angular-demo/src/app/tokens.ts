import { InjectionToken } from '@angular/core'

/** True when the app was bootstrapped with real Okta credentials. */
export const OKTA_IS_CONFIGURED = new InjectionToken<boolean>('OKTA_IS_CONFIGURED')
