<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class DemoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $page = $this->get('/')->assertOk()->viewData('page');
        $this->withHeader('X-Inertia-Version', $page['version'] ?? '');
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function pages(): array
    {
        return [
            'toasts' => ['/', 'Toasts'],
            'notifications' => ['/notifications', 'Notifications'],
            'preferences' => ['/preferences', 'Preferences'],
        ];
    }

    #[DataProvider('pages')]
    public function test_pages_render_for_the_demo_user_with_the_inbox_shared(string $url, string $component): void
    {
        $this->get($url, ['X-Inertia' => 'true'])
            ->assertOk()
            ->assertJsonPath('component', $component)
            ->assertJsonPath('props.inertiauiInbox.url', '/_inertia-notifications')
            ->assertJsonPath('props.inertiauiInbox.unread', 0);
    }

    public function test_a_flashed_toast_reaches_the_next_page_once(): void
    {
        $this->from('/')->post('/demo/toasts', ['scenario' => 'success'])->assertRedirect('/');

        $this->get('/', ['X-Inertia' => 'true'])
            ->assertOk()
            ->assertJsonPath('flash.inertiaui.toasts.0.type', 'success')
            ->assertJsonPath('flash.inertiaui.toasts.0.title', 'Profile saved');

        $this->get('/', ['X-Inertia' => 'true'])->assertOk()->assertJsonMissingPath('flash.inertiaui');
    }

    public function test_a_json_endpoint_sends_its_toast_in_a_header(): void
    {
        // The browser asks for the header, which initNotifications() adds to the requests of Inertia's HTTP client
        $response = $this->postJson('/demo/api/archive', [], ['X-InertiaUI-Toasts' => '1'])->assertOk()->assertJson(['archived' => true]);

        $this->assertStringContainsString('Archived from a JSON endpoint', rawurldecode((string) $response->headers->get('X-InertiaUI-Toasts')));
    }

    public function test_a_notification_is_stored_and_counted(): void
    {
        $this->from('/notifications')->post('/demo/notifications', ['scenario' => 'invoice'])->assertRedirect('/notifications');

        $this->get('/notifications', ['X-Inertia' => 'true'])
            ->assertOk()
            ->assertJsonPath('props.inertiauiInbox.unread', 1)
            ->assertJsonPath('props.notifications.data.0.category', 'billing')
            ->assertJsonPath('props.notifications.data.0.actions.0.label', 'Send receipt');
    }

    public function test_replies_in_one_thread_share_a_group(): void
    {
        $this->post('/demo/notifications', ['scenario' => 'replies']);

        $groups = $this->get('/notifications', ['X-Inertia' => 'true'])->json('props.notifications.data.*.group');

        $this->assertSame(['issue:42', 'issue:42', 'issue:42'], $groups);
    }

    public function test_a_simulated_arrival_returns_the_stored_notification(): void
    {
        $id = $this->postJson('/demo/arrivals')
            ->assertOk()
            ->assertJsonPath('notification.title', 'Liam Chen mentioned you')
            ->assertJsonPath('notification.readAt', null)
            ->json('notification.id');

        $this->assertTrue(User::demo()->inbox()->whereKey($id)->exists());
    }

    public function test_an_announcement_shows_in_the_inbox(): void
    {
        $this->post('/demo/announcements');

        $this->get('/notifications', ['X-Inertia' => 'true'])
            ->assertOk()
            ->assertJsonPath('props.notifications.data.0.announcement', true)
            ->assertJsonPath('props.notifications.data.0.title', 'Scheduled maintenance on Sunday');
    }
}
