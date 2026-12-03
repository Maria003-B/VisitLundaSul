"use client";

import { signIn } from "next-auth/react";
import styles from "./backoffice.module.css";

export function SignInButton({ enabled }: { enabled: boolean }) {
  return (
    <button
      className={styles.signInButton}
      type="button"
      disabled={!enabled}
      onClick={() => {
        if (enabled) {
          void signIn("google", { callbackUrl: "/backoffice/painel" });
        }
      }}
    >
      Entrar com Conta Institucional Google
    </button>
  );
}
