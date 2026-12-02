/**
 * use:enhance for a form inside an ActionDialog: closes the dialog when the action succeeds, and hands any error back
 * so it can be shown inside the dialog (the page shows it too). keepOpen(submitter) can keep it open, e.g. after "Send me a test".
 */
export const dialogSubmit = ({ close, setError, keepOpen = () => false }) => ({ submitter }) => {
  setError('');
  return async ({ result, update }) => {
    await update({ reset: result.type === 'success' && !keepOpen(submitter) });
    if (result.type === 'success' && !keepOpen(submitter)) close();
    else if (result.type === 'failure') setError(result.data?.error ?? 'That didn’t work. Please try again.');
  };
};
