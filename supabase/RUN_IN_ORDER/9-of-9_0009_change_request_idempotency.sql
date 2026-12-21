-- Paying twice for a change must be impossible, even with two taps at once or a retry after a lost connection.
-- 1. A key from the browser: the same key from the same member always means the same request.
alter table public.change_requests add column if not exists idem_key text;
create unique index if not exists change_requests_member_idem_key on public.change_requests (user_id, idem_key) where idem_key is not null;
-- 2. One unfinished request per plan. Two taps cannot both create a payable request.
--    If this fails, two unfinished requests already exist for one plan: look at them with
--      select order_id, count(*) from public.change_requests where status in ('awaiting_payment','open') group by order_id having count(*) > 1;
--    close the extra ones (status 'rejected') and run this file again.
create unique index if not exists change_requests_one_open_per_order on public.change_requests (order_id) where status in ('awaiting_payment', 'open');
