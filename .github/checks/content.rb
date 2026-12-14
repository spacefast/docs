require "yaml"

abort "Missing content/index.md" unless File.file?("content/index.md")
Dir.glob("content/**/*", File::FNM_DOTMATCH).each do |path|
  abort "#{path}: links are not supported" if File.symlink?(path)
  next if File.directory?(path)
  abort "#{path}: expected a Markdown file" unless File.extname(path) == ".md"

  source = File.read(path, encoding: "UTF-8").gsub("\r\n", "\n")
  if source.match?(/\bspacepress(?:\\?\.|%2e)dev\b/i)
    abort "#{path}: explain the SpacePress workflow here or link to a Spacefast guide"
  end
  header, body = source.delete_prefix("---\n").split("\n---\n", 2)
  abort "#{path}: missing front matter" unless source.start_with?("---\n") && body
  fields = YAML.safe_load(header, filename: path)
  abort "#{path}: expected a front matter mapping" unless fields.is_a?(Hash)
  %w[title description].each do |name|
    value = fields[name]
    abort "#{path}: missing #{name}" unless value.is_a?(String) && !value.strip.empty?
  end
  abort "#{path}: empty document" if body.strip.empty?
end
