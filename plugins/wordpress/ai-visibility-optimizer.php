<?php
/**
 * Plugin Name: AI Visibility Optimizer
 * Plugin URI: https://aio-optimizer.com
 * Description: Optimize your WordPress site for AI search engines like ChatGPT, Gemini, Claude, and Perplexity.
 * Version: 1.0.0
 * Author: AIO Team
 * License: MIT
 * Text Domain: ai-visibility-optimizer
 */

if (!defined('ABSPATH')) {
    exit;
}

define('AIO_VERSION', '1.0.0');
define('AIO_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('AIO_PLUGIN_URL', plugin_dir_url(__FILE__));

class AIO_Visibility_Optimizer {
    
    private static $instance = null;
    
    public static function instance() {
        if (is_null(self::$instance)) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function __construct() {
        add_action('init', array($this, 'init'));
        add_action('wp_head', array($this, 'add_json_ld'));
        add_action('wp_head', array($this, 'add_meta_tags'));
        add_action('wp_head', array($this, 'add_content_signal'));
        add_filter('robots_txt', array($this, 'optimize_robots_txt'), 10, 2);
        add_action('init', array($this, 'serve_llms_txt'));
        add_action('init', array($this, 'serve_agents_json'));
        add_action('admin_menu', array($this, 'add_admin_menu'));
        add_action('admin_init', array($this, 'register_settings'));
    }
    
    public function init() {
        // Load dependencies
        require_once AIO_PLUGIN_DIR . 'includes/class-schema-generator.php';
        require_once AIO_PLUGIN_DIR . 'includes/class-robots-optimizer.php';
        require_once AIO_PLUGIN_DIR . 'includes/class-llms-generator.php';
    }
    
    /**
     * Add JSON-LD structured data to head
     */
    public function add_json_ld() {
        if (is_singular()) {
            $post = get_post();
            $schema = $this->generate_post_schema($post);
            echo '<script type="application/ld+json">' . json_encode($schema) . '</script>' . "\n";
        } elseif (is_front_page()) {
            $schema = $this->generate_website_schema();
            echo '<script type="application/ld+json">' . json_encode($schema) . '</script>' . "\n";
        }
        
        // Organization schema on all pages
        $org_schema = $this->generate_organization_schema();
        echo '<script type="application/ld+json">' . json_encode($org_schema) . '</script>' . "\n";
    }
    
    /**
     * Add AI-friendly meta tags
     */
    public function add_meta_tags() {
        if (is_singular()) {
            $post = get_post();
            $excerpt = !empty($post->post_excerpt) ? $post->post_excerpt : wp_trim_words($post->post_content, 50);
            ?>
<meta name="description" content="<?php echo esc_attr($excerpt); ?>">
<meta property="og:title" content="<?php echo esc_attr(get_the_title()); ?>">
<meta property="og:description" content="<?php echo esc_attr($excerpt); ?>">
<meta property="og:url" content="<?php echo esc_url(get_permalink()); ?>">
<meta property="og:type" content="article">
<meta property="og:image" content="<?php echo esc_url(get_the_post_thumbnail_url()); ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?php echo esc_attr(get_the_title()); ?>">
<meta name="twitter:description" content="<?php echo esc_attr($excerpt); ?>">
            <?php
        }
    }
    
    /**
     * Add Content-Signal header
     */
    public function add_content_signal() {
        $ai_train = get_option('aio_ai_train', 'yes');
        $search = get_option('aio_search', 'yes');
        $ai_input = get_option('aio_ai_input', 'yes');
        
        header("Content-Signal: ai-train={$ai_train}, search={$search}, ai-input={$ai_input}");
    }
    
    /**
     * Optimize robots.txt for AI crawlers
     */
    public function optimize_robots_txt($output, $public) {
        if (!$public) return $output;
        
        $output .= "\n# AI Visibility Optimizer - AI Crawlers\n";
        $output .= "\n# OpenAI\n";
        $output .= "User-agent: GPTBot\nAllow: /\n\n";
        $output .= "User-agent: OAI-SearchBot\nAllow: /\n\n";
        $output .= "User-agent: ChatGPT-User\nAllow: /\n\n";
        
        $output .= "# Anthropic\n";
        $output .= "User-agent: ClaudeBot\nAllow: /\n\n";
        $output .= "User-agent: Claude-Web\nAllow: /\n\n";
        $output .= "User-agent: Anthropic-AI\nAllow: /\n\n";
        
        $output .= "# Perplexity\n";
        $output .= "User-agent: PerplexityBot\nAllow: /\n\n";
        
        $output .= "# Google AI\n";
        $output .= "User-agent: Google-Extended\nAllow: /\n\n";
        
        $output .= "# Meta AI\n";
        $output .= "User-agent: Meta-ExternalAgent\nAllow: /\n\n";
        
        $output .= "# Common Crawl\n";
        $output .= "User-agent: CCBot\nAllow: /\n\n";
        
        $output .= "# AI-friendly content\n";
        $output .= "Sitemap: " . home_url('/sitemap.xml') . "\n";
        
        return $output;
    }
    
    /**
     * Serve llms.txt
     */
    public function serve_llms_txt() {
        if ($_SERVER['REQUEST_URI'] === '/llms.txt') {
            $content = $this->generate_llms_txt();
            header('Content-Type: text/markdown; charset=utf-8');
            header('Cache-Control: public, max-age=3600');
            echo $content;
            exit;
        }
    }
    
    /**
     * Serve agents.json
     */
    public function serve_agents_json() {
        if ($_SERVER['REQUEST_URI'] === '/.well-known/agents.json') {
            $content = $this->generate_agents_json();
            header('Content-Type: application/json; charset=utf-8');
            header('Cache-Control: public, max-age=3600');
            echo json_encode($content, JSON_PRETTY_PRINT);
            exit;
        }
    }
    
    /**
     * Generate llms.txt content
     */
    private function generate_llms_txt() {
        $site_name = get_bloginfo('name');
        $site_description = get_bloginfo('description');
        
        $content = "# {$site_name}\n\n";
        $content .= "> {$site_description}\n\n";
        
        $content .= "## Pages\n\n";
        
        $pages = get_pages(array(
            'number' => 20,
            'sort_column' => 'menu_order',
            'post_status' => 'publish'
        ));
        
        foreach ($pages as $page) {
            $title = $page->post_title;
            $url = get_permalink($page->ID);
            $excerpt = wp_trim_words($page->post_content, 20);
            $content .= "- [{$title}]({$url}): {$excerpt}\n";
        }
        
        $content .= "\n## Posts\n\n";
        
        $posts = get_posts(array(
            'numberposts' => 20,
            'post_status' => 'publish'
        ));
        
        foreach ($posts as $post) {
            $title = $post->post_title;
            $url = get_permalink($post->ID);
            $excerpt = wp_trim_words($post->post_content, 20);
            $content .= "- [{$title}]({$url}): {$excerpt}\n";
        }
        
        return $content;
    }
    
    /**
     * Generate agents.json content
     */
    private function generate_agents_json() {
        $site_name = get_bloginfo('name');
        $site_url = home_url();
        $site_description = get_bloginfo('description');
        
        return array(
            '$schema' => 'https://agentprotocol.ai/schemas/agents.json',
            'version' => '1.0.0',
            'siteInfo' => array(
                'name' => $site_name,
                'description' => $site_description,
                'logoUrl' => get_site_icon_url(),
                'primaryUrl' => $site_url
            ),
            'aiContent' => array(
                'llmsTxt' => $site_url . '/llms.txt',
                'llmsFullTxt' => $site_url . '/llms-full.txt'
            ),
            'capabilities' => array(
                array(
                    'name' => 'GetLLMContext',
                    'description' => 'Returns curated content for AI/LLM consumption',
                    'endpoint' => $site_url . '/llms.txt',
                    'method' => 'GET',
                    'contentType' => 'text/markdown'
                )
            )
        );
    }
    
    /**
     * Generate schema for a post
     */
    private function generate_post_schema($post) {
        $schema = array(
            '@context' => 'https://schema.org',
            '@type' => 'Article',
            'headline' => get_the_title($post),
            'description' => wp_trim_words($post->post_content, 30),
            'url' => get_permalink($post),
            'datePublished' => get_the_date('c', $post),
            'dateModified' => get_the_modified_date('c', $post),
            'author' => array(
                '@type' => 'Person',
                'name' => get_the_author_meta('display_name', $post->post_author)
            ),
            'publisher' => array(
                '@type' => 'Organization',
                'name' => get_bloginfo('name'),
                'logo' => array(
                    '@type' => 'ImageObject',
                    'url' => get_site_icon_url()
                )
            )
        );
        
        if (has_post_thumbnail($post)) {
            $schema['image'] = get_the_post_thumbnail_url($post, 'full');
        }
        
        return $schema;
    }
    
    /**
     * Generate website schema
     */
    private function generate_website_schema() {
        return array(
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => get_bloginfo('name'),
            'url' => home_url(),
            'description' => get_bloginfo('description'),
            'potentialAction' => array(
                '@type' => 'SearchAction',
                'target' => home_url('/?s={search_term_string}'),
                'query-input' => 'required name=search_term_string'
            )
        );
    }
    
    /**
     * Generate organization schema
     */
    private function generate_organization_schema() {
        return array(
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => get_bloginfo('name'),
            'url' => home_url(),
            'logo' => get_site_icon_url()
        );
    }
    
    /**
     * Add admin menu
     */
    public function add_admin_menu() {
        add_menu_page(
            'AI Visibility',
            'AI Visibility',
            'manage_options',
            'aio-optimizer',
            array($this, 'admin_page'),
            'dashicons-visibility',
            80
        );
    }
    
    /**
     * Register settings
     */
    public function register_settings() {
        register_setting('aio_settings', 'aio_ai_train');
        register_setting('aio_settings', 'aio_search');
        register_setting('aio_settings', 'aio_ai_input');
    }
    
    /**
     * Admin page
     */
    public function admin_page() {
        ?>
        <div class="wrap">
            <h1>AI Visibility Optimizer</h1>
            <form method="post" action="options.php">
                <?php settings_fields('aio_settings'); ?>
                <table class="form-table">
                    <tr>
                        <th scope="row">AI Training</th>
                        <td>
                            <select name="aio_ai_train">
                                <option value="yes" <?php selected(get_option('aio_ai_train'), 'yes'); ?>>Allow</option>
                                <option value="no" <?php selected(get_option('aio_ai_train'), 'no'); ?>>Block</option>
                            </select>
                            <p class="description">Allow AI models to train on your content</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row">AI Search</th>
                        <td>
                            <select name="aio_search">
                                <option value="yes" <?php selected(get_option('aio_search'), 'yes'); ?>>Allow</option>
                                <option value="no" <?php selected(get_option('aio_search'), 'no'); ?>>Block</option>
                            </select>
                            <p class="description">Allow AI search engines to index your content</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row">AI Input</th>
                        <td>
                            <select name="aio_ai_input">
                                <option value="yes" <?php selected(get_option('aio_ai_input'), 'yes'); ?>>Allow</option>
                                <option value="no" <?php selected(get_option('aio_ai_input'), 'no'); ?>>Block</option>
                            </select>
                            <p class="description">Allow AI assistants to use your content as input</p>
                        </td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
            
            <h2>AI Visibility Status</h2>
            <table class="widefat">
                <thead>
                    <tr>
                        <th>Feature</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>llms.txt</td>
                        <td><?php echo $this->check_file_exists('/llms.txt') ? '✅ Active' : '❌ Missing'; ?></td>
                    </tr>
                    <tr>
                        <td>agents.json</td>
                        <td><?php echo $this->check_file_exists('/.well-known/agents.json') ? '✅ Active' : '❌ Missing'; ?></td>
                    </tr>
                    <tr>
                        <td>Schema.org JSON-LD</td>
                        <td>✅ Active</td>
                    </tr>
                    <tr>
                        <td>Open Graph Tags</td>
                        <td>✅ Active</td>
                    </tr>
                    <tr>
                        <td>Content-Signal Header</td>
                        <td>✅ Active</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <?php
    }
    
    private function check_file_exists($path) {
        $response = wp_remote_get(home_url($path));
        return !is_wp_error($response) && wp_remote_retrieve_response_code($response) === 200;
    }
}

// Initialize plugin
AIO_Visibility_Optimizer::instance();
