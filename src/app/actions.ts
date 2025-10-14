'use server';

import { redirect } from 'next/navigation';

async function artificialDelay() {
  return new Promise((resolve) => setTimeout(resolve, 1000));
}

export async function loginAction() {
  await artificialDelay();
  redirect('/chat');
}

export async function signupAction() {
  await artificialDelay();
  redirect('/chat');
}
